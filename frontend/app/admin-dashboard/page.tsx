"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Download,
  Ban,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest, getStoredUser } from "@/lib/api";
import { formatDate } from "@/lib/utils";

const OWNER_EMAIL = "mohammedtanveer0049@gmail.com";

interface ManagedUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  accountStatus?: string;
  blocked?: boolean;
  lastLoginAt?: string | null;
  isProtectedAdmin?: boolean;
}

function isOwnerAccount(u?: { email?: string; role?: string } | null): boolean {
  if (!u) return false;
  const email = String(u.email || "").toLowerCase();
  const role = String(u.role || "").toLowerCase();
  return email === OWNER_EMAIL || role === "owner" || role === "super_admin";
}

function toCsvValue(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiRequest<ManagedUser[]>("/admin/users");
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const current = getStoredUser();
    const ok = isOwnerAccount(current);
    setAuthorized(ok);
    setCheckedAuth(true);
    if (ok) {
      fetchUsers();
    }
  }, [fetchUsers]);

  const handleToggleBlock = async (u: ManagedUser) => {
    const isBlocked = Boolean(u.blocked) || String(u.accountStatus || "").toUpperCase() === "BLOCKED";
    const actionLabel = isBlocked ? "Unblock" : "Block";
    if (!confirm(`${actionLabel} "${u.fullName}" (${u.email})?`)) return;
    try {
      const endpoint = isBlocked
        ? `/admin/users/${u.id}/unblock`
        : `/admin/users/${u.id}/block`;
      await apiRequest(endpoint, { method: "PATCH" });
      toast(`${actionLabel}ed ${u.email}`, "success");
      fetchUsers();
    } catch (err) {
      toast(err instanceof Error ? err.message : `${actionLabel} failed`, "error");
    }
  };

  const handleRemove = async (u: ManagedUser) => {
    if (!confirm(`Permanently remove "${u.fullName}" (${u.email})? This action cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/users/${u.id}`, { method: "DELETE" });
      toast(`Removed ${u.email}`, "success");
      fetchUsers();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Remove failed", "error");
    }
  };

  const handleExportCsv = () => {
    const headers = ["ID", "Full Name", "Email", "Role", "Status", "Last Login"];
    const rows = users.map((u) => {
      const owner = Boolean(u.isProtectedAdmin) || isOwnerAccount(u);
      const blocked = Boolean(u.blocked) || String(u.accountStatus || "").toUpperCase() === "BLOCKED";
      return [
        u.id,
        u.fullName,
        u.email,
        owner ? "OWNER" : "USER",
        blocked ? "Blocked" : "Active",
        u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never",
      ].map(toCsvValue).join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stockpulse-users.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("Exported user list to CSV", "success");
  };

  if (!checkedAuth) return null;

  if (!authorized) {
    return (
      <AppShell title="Admin Command Center" subtitle="Owner access required">
        <div className="max-w-lg mx-auto mt-16 bg-white rounded-3xl p-8 border border-red-100 shadow-card-3d text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Access Denied</h1>
          <p className="text-sm text-slate-600">
            This Admin Command Center is restricted to the authorized Owner account.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">
              Go to Dashboard
            </Link>
            <Link href="/login" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
              Sign In
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Admin Command Center" subtitle="Owner-only user management console">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-glow-blue">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Command Center</h1>
            <p className="text-xs text-slate-500">Authorized Owner: {OWNER_EMAIL}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-glow-blue hover:opacity-95 transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[880px]">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Full Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Last Login</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    {loading ? "Loading registered users..." : "No registered users found."}
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const owner = Boolean(u.isProtectedAdmin) || isOwnerAccount(u);
                  const blocked = Boolean(u.blocked) || String(u.accountStatus || "").toUpperCase() === "BLOCKED";
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{u.id.slice(0, 8)}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">{u.fullName}</td>
                      <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          owner ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-700"
                        }`}>
                          {owner ? "OWNER" : "USER"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {blocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never"}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        {owner ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" /> Protected
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleBlock(u)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                blocked
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                              }`}
                            >
                              {blocked ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                              {blocked ? "Unblock" : "Block"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemove(u)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
