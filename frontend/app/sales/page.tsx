"use client";

import React, { useEffect, useState } from "react";
import { Download, Search, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { exportToCSV, formatDate, formatINR } from "@/lib/utils";
import type { Sale } from "@/types";

export default function SalesPage() {
  const { toast } = useToast();
  const [sales, setSales] = useState<Sale[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const load = () =>
    apiRequest<{ content: Sale[] }>("/sales?size=100")
      .then((res) => setSales(res.content || []))
      .catch((e) => toast(e.message, "error"));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = sales.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.invoiceNumber.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q);
    const matchesFilter = filter === "ALL" || s.orderStatus === filter || s.paymentMethod === filter;
    return matchesSearch && matchesFilter;
  });

  const handleReturn = async (sale: Sale) => {
    const firstItem = sale.items?.[0];
    if (!firstItem) return;
    if (!confirm(`Process return of 1 × "${firstItem.productName}" for ${sale.invoiceNumber}?`)) return;
    try {
      await apiRequest(`/sales/${sale.id}/return`, {
        method: "POST",
        body: JSON.stringify({
          productId: firstItem.product.id,
          quantity: 1,
          reason: "Customer return",
          restock: true,
        }),
      });
      toast("Return processed and stock restored", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Return failed", "error");
    }
  };

  return (
    <AppShell title="Sales History" subtitle="Track completed invoices, payment statuses, and returns">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice or customer..."
              className="h-10 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm w-64"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
          >
            <option value="ALL">All Orders</option>
            <option value="COMPLETED">Completed</option>
            <option value="RETURNED">Returned</option>
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
          </select>
        </div>

        <button
          onClick={() =>
            exportToCSV(
              "sales-report.csv",
              filtered.map((s) => ({
                Invoice: s.invoiceNumber,
                Date: formatDate(s.saleDate),
                Customer: s.customerName,
                Subtotal: s.subtotal,
                GST: s.gstAmount,
                Total: s.totalAmount,
                Profit: s.profitAmount,
                Payment: s.paymentMethod,
                Status: s.orderStatus,
              }))
            )
          }
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[820px]">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-5 py-3.5">Invoice</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Method</th>
              <th className="px-4 py-3.5 text-right">GST</th>
              <th className="px-4 py-3.5 text-right">Total</th>
              <th className="px-4 py-3.5 text-right">Profit</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-bold text-blue-600">{s.invoiceNumber}</td>
                <td className="px-4 py-3.5 text-slate-500">{formatDate(s.saleDate)}</td>
                <td className="px-4 py-3.5 font-medium text-slate-900">{s.customerName}</td>
                <td className="px-4 py-3.5"><span className="px-2 py-0.5 rounded-lg bg-slate-100 text-xs font-semibold">{s.paymentMethod}</span></td>
                <td className="px-4 py-3.5 text-right text-slate-600">{formatINR(s.gstAmount)}</td>
                <td className="px-4 py-3.5 text-right font-bold text-slate-900">{formatINR(s.totalAmount)}</td>
                <td className="px-4 py-3.5 text-right font-semibold text-emerald-600">{formatINR(s.profitAmount)}</td>
                <td className="px-4 py-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    s.orderStatus === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {s.orderStatus}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  {s.orderStatus === "COMPLETED" && (
                    <button
                      onClick={() => handleReturn(s)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-amber-600"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
