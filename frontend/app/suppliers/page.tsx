"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Phone, Mail, Truck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import type { Supplier } from "@/types";

export default function SuppliersPage() {
  const { toast } = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [form, setForm] = useState({ name: "", contactPerson: "", phone: "", email: "", gstin: "", city: "" });

  const load = () =>
    apiRequest<Supplier[]>("/suppliers")
      .then(setSuppliers)
      .catch((e) => toast(e.message, "error"));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/suppliers", { method: "POST", body: JSON.stringify(form) });
      setForm({ name: "", contactPerson: "", phone: "", email: "", gstin: "", city: "" });
      toast("Supplier added", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to add supplier", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this supplier?")) return;
    try {
      await apiRequest(`/suppliers/${id}`, { method: "DELETE" });
      toast("Supplier removed", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <AppShell title="Suppliers" subtitle="Track vendor contacts, GST details, and payables">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d h-fit space-y-3.5">
          <h2 className="text-base font-bold text-slate-900">Add Supplier</h2>
          <input required placeholder="Business Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="GSTIN" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" className="w-full h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Save Supplier
          </button>
        </form>

        <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
          {suppliers.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{s.name}</h3>
                    <p className="text-xs text-slate-500">{s.contactPerson || "Primary Contact"}</p>
                    {s.phone && <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><Phone className="w-3 h-3" /> {s.phone}</p>}
                    {s.email && <p className="text-xs text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" /> {s.email}</p>}
                  </div>
                </div>
                <button onClick={() => handleDelete(s.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{s.city || s.gstin || s.paymentTerms}</span>
                <span className={`font-bold ${s.outstandingBalance > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                  {s.outstandingBalance > 0 ? `Due ${formatINR(s.outstandingBalance)}` : "Settled"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
