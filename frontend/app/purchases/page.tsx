"use client";

import React, { useEffect, useState } from "react";
import { Plus, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/utils";
import type { Product, Purchase, Supplier } from "@/types";

export default function PurchasesPage() {
  const { toast } = useToast();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [supplierId, setSupplierId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("20");
  const [unitPrice, setUnitPrice] = useState("");
  const [markReceived, setMarkReceived] = useState(true);

  const load = async () => {
    try {
      const [po, sup, prod] = await Promise.all([
        apiRequest<Purchase[]>("/purchases"),
        apiRequest<Supplier[]>("/suppliers"),
        apiRequest<{ content: Product[] }>("/products?size=100"),
      ]);
      setPurchases(po);
      setSuppliers(sup);
      setProducts(prod.content || []);
      if (!supplierId && sup.length) setSupplierId(sup[0].id);
      if (!productId && prod.content?.length) {
        setProductId(prod.content[0].id);
        setUnitPrice(String(prod.content[0].purchasePrice));
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to load purchases", "error");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/purchases", {
        method: "POST",
        body: JSON.stringify({
          supplierId,
          items: [{ productId, quantity: Number(quantity), unitPrice: Number(unitPrice) || undefined }],
          paymentStatus: "PAID",
          markReceived,
        }),
      });
      toast("Purchase order saved", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not create purchase order", "error");
    }
  };

  const receiveOrder = async (id: string) => {
    try {
      await apiRequest(`/purchases/${id}/receive`, { method: "POST" });
      toast("Stock received and inventory updated!", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to receive order", "error");
    }
  };

  return (
    <AppShell title="Purchase Orders" subtitle="Order stock from suppliers and replenish inventory automatically">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreate} className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d h-fit space-y-4">
          <h2 className="text-base font-bold text-slate-900">New Purchase Order</h2>
          <div>
            <label className="text-xs font-semibold text-slate-600">Supplier</label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            >
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Product</label>
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                const found = products.find((p) => p.id === e.target.value);
                if (found) setUnitPrice(String(found.purchasePrice));
              }}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            >
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600">Quantity</label>
              <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Unit Cost (₹)</label>
              <input type="number" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={markReceived} onChange={(e) => setMarkReceived(e.target.checked)} className="rounded" />
            Mark as received & add stock immediately
          </label>
          <button type="submit" className="w-full h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Create Purchase Order
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[660px]">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">PO Number</th>
                <th className="px-4 py-3.5">Supplier</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-bold text-slate-900">{po.purchaseNumber}</td>
                  <td className="px-4 py-3.5 text-slate-700">{po.supplier?.name}</td>
                  <td className="px-4 py-3.5 text-slate-500">{formatDate(po.purchaseDate)}</td>
                  <td className="px-4 py-3.5 text-right font-bold">{formatINR(po.totalAmount)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      po.status === "RECEIVED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}>
                      {po.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {po.status !== "RECEIVED" && (
                      <button
                        onClick={() => receiveOrder(po.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Received
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
