"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import type { BusinessSettings } from "@/types";

export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<BusinessSettings>({
    businessName: "StockPulse Retail Mart",
    tagline: "Smart Inventory, Billing & Business Growth",
    address: "",
    phone: "",
    email: "",
    gstin: "",
    currencySymbol: "₹",
    currencyCode: "INR",
    defaultGstRate: 18,
    invoicePrefix: "INV",
    allowNegativeStock: false,
    lowStockNotifications: true,
  });

  useEffect(() => {
    apiRequest<BusinessSettings>("/settings")
      .then((data) => {
        if (data) setSettings(data);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/settings", { method: "PUT", body: JSON.stringify(settings) });
      toast("Business settings saved successfully", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save settings", "error");
    }
  };

  return (
    <AppShell title="Business Settings" subtitle="Configure your store profile, invoice prefix, and alert preferences">
      <form onSubmit={handleSave} className="max-w-3xl bg-white rounded-3xl p-7 border border-slate-100 shadow-card-3d space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600">Business Name</label>
            <input
              value={settings.businessName}
              onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Phone</label>
            <input
              value={settings.phone || ""}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Email</label>
            <input
              value={settings.email || ""}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">GSTIN</label>
            <input
              value={settings.gstin || ""}
              onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Invoice Prefix</label>
            <input
              value={settings.invoicePrefix}
              onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600">Store Address</label>
            <textarea
              rows={2}
              value={settings.address || ""}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="mt-1 w-full p-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={settings.lowStockNotifications}
              onChange={(e) => setSettings({ ...settings, lowStockNotifications: e.target.checked })}
              className="rounded"
            />
            Enable automatic low-stock and out-of-stock alerts
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={settings.allowNegativeStock}
              onChange={(e) => setSettings({ ...settings, allowNegativeStock: e.target.checked })}
              className="rounded"
            />
            Allow negative stock levels during billing (Admin override)
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-glow-blue"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      </form>
    </AppShell>
  );
}
