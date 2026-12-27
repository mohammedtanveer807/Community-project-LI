"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Phone, Mail, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import type { Customer } from "@/types";

export default function CustomersPage() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", address: "", gstin: "" });

  const load = () =>
    apiRequest<Customer[]>("/customers")
      .then(setCustomers)
      .catch((e) => toast(e.message, "error"));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/customers", { method: "POST", body: JSON.stringify(form) });
      setForm({ fullName: "", phone: "", email: "", address: "", gstin: "" });
      toast("Customer added", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to add customer", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this customer?")) return;
    try {
      await apiRequest(`/customers/${id}`, { method: "DELETE" });
      toast("Customer removed", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const filtered = customers.filter((c) =>
    !search.trim() || c.fullName.toLowerCase().includes(search.toLowerCase()) || (c.phone || "").includes(search)
  );

  return (
    <AppShell title="Customers" subtitle="Manage buyer directory and lifetime purchase value">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d h-fit space-y-3.5">
          <h2 className="text-base font-bold text-slate-900">Add Customer</h2>
          <input required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="GSTIN (Optional)" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <textarea placeholder="Address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full p-3 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" className="w-full h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Save Customer
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer..." className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {filtered.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">{c.fullName}</h3>
                    {c.phone && <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><Phone className="w-3 h-3" /> {c.phone}</p>}
                    {c.email && <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" /> {c.email}</p>}
                  </div>
                  <button onClick={() => handleDelete(c.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{c.totalOrders} orders</span>
                  <span className="font-bold text-blue-600 text-sm">{formatINR(c.totalPurchases)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
