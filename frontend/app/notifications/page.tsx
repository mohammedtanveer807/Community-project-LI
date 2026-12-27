"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCheck, Bell } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { NotificationItem } from "@/types";

export default function NotificationsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () =>
    apiRequest<NotificationItem[]>("/notifications")
      .then(setItems)
      .catch((e) => toast(e.message, "error"));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markAllRead = async () => {
    await apiRequest("/notifications/read-all", { method: "PATCH" });
    toast("All alerts marked as read", "success");
    load();
  };

  const markRead = async (id: string) => {
    await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
    load();
  };

  return (
    <AppShell title="Notifications" subtitle="Low-stock warnings, out-of-stock alerts, and business updates">
      <div className="flex justify-end mb-4">
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">You are all caught up.</p>
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`bg-white rounded-2xl p-5 border shadow-card-3d flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                n.read ? "border-slate-100 opacity-75" : n.severity === "CRITICAL" ? "border-red-200" : "border-amber-200"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    n.severity === "CRITICAL" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{formatDate(n.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href="/inventory" className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                  Restock
                </Link>
                {!n.read && (
                  <button onClick={() => markRead(n.id)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600">
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
