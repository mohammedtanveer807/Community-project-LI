"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, AlertTriangle, RefreshCcw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/utils";
import type { InventoryTransaction, Product } from "@/types";

export default function InventoryPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [productId, setProductId] = useState("");
  const [action, setAction] = useState<"STOCK_IN" | "STOCK_OUT" | "DAMAGED" | "EXPIRED">("STOCK_IN");
  const [quantity, setQuantity] = useState("10");
  const [reason, setReason] = useState("");

  const load = async () => {
    try {
      const [inv, txs] = await Promise.all([
        apiRequest<Product[]>("/inventory"),
        apiRequest<{ content: InventoryTransaction[] }>("/inventory/transactions?size=30"),
      ]);
      setProducts(inv);
      setTransactions(txs.content || []);
      if (!productId && inv.length) setProductId(inv[0].id);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to load inventory", "error");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint =
        action === "STOCK_IN"
          ? "/inventory/stock-in"
          : action === "STOCK_OUT"
          ? "/inventory/stock-out"
          : `/inventory/adjust?type=${action}`;
      await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({ productId, quantity: Number(quantity), reason }),
      });
      toast("Inventory updated successfully", "success");
      setReason("");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Stock update failed", "error");
    }
  };

  const lowStock = products.filter((p) => p.currentStock <= p.minStockLevel);
  const totalValue = products.reduce((sum, p) => sum + Number(p.purchasePrice) * p.currentStock, 0);

  return (
    <AppShell title="Inventory Control" subtitle="Track stock balances, movements, and reorder alerts">
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Units in Stock</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {products.reduce((s, p) => s + p.currentStock, 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d">
          <p className="text-xs font-semibold text-slate-500 uppercase">Inventory Valuation</p>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">{formatINR(totalValue)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d">
          <p className="text-xs font-semibold text-slate-500 uppercase">Needs Attention</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> {lowStock.length} items
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 mb-6">
        <form onSubmit={handleAdjust} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d space-y-4">
          <h2 className="text-base font-bold text-slate-900">Quick Stock Movement</h2>
          <div>
            <label className="text-xs font-semibold text-slate-600">Product</label>
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.currentStock} {p.unit})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600">Movement Type</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as typeof action)}
                className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              >
                <option value="STOCK_IN">Stock In (+)</option>
                <option value="STOCK_OUT">Stock Out (-)</option>
                <option value="DAMAGED">Damaged (-)</option>
                <option value="EXPIRED">Expired (-)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Quantity</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Reason / Notes</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Supplier delivery, shelf damage"
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" /> Record Stock Update
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <h2 className="text-base font-bold text-slate-900 mb-4">Restock Recommendations</h2>
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {lowStock.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">No low-stock alerts right now.</p>
            ) : (
              lowStock.map((p) => {
                const recommended = Math.max(p.minStockLevel * 2 - p.currentStock, 10);
                return (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        Current: <strong>{p.currentStock}</strong> · Min: {p.minStockLevel} · Suggest ordering <strong>+{recommended} {p.unit}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setProductId(p.id);
                        setAction("STOCK_IN");
                        setQuantity(String(recommended));
                        setReason("Restock replenishment");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                    >
                      Quick Fill
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Movement History */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Stock Movement History</h2>
        </div>
        <table className="w-full text-sm text-left min-w-[700px]">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Change</th>
              <th className="px-4 py-3 text-right">Balance</th>
              <th className="px-6 py-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/70">
                <td className="px-6 py-3 text-slate-500">{formatDate(tx.createdAt)}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{tx.product?.name}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {tx.quantityChange >= 0 ? <ArrowDownLeft className="w-3 h-3 text-emerald-600" /> : <ArrowUpRight className="w-3 h-3 text-red-500" />}
                    {tx.transactionType}
                  </span>
                </td>
                <td className={`px-4 py-3 text-right font-bold ${tx.quantityChange >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {tx.quantityChange >= 0 ? `+${tx.quantityChange}` : tx.quantityChange}
                </td>
                <td className="px-4 py-3 text-right text-slate-700 font-medium">{tx.newStock}</td>
                <td className="px-6 py-3 text-slate-500">{tx.reason || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
