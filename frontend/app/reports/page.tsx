"use client";

import React, { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { exportToCSV, formatINR } from "@/lib/utils";

export default function ReportsPage() {
  const { toast } = useToast();
  const [pnl, setPnl] = useState<Record<string, number>>({});
  const [inv, setInv] = useState<Record<string, unknown>>({});
  const [gstRows, setGstRows] = useState<{ gstRate: string; taxableValue: number; gstAmount: number }[]>([]);

  useEffect(() => {
    Promise.all([
      apiRequest<Record<string, number>>("/reports/profit-loss"),
      apiRequest<Record<string, unknown>>("/reports/inventory"),
      apiRequest<typeof gstRows>("/reports/gst"),
    ])
      .then(([p, i, g]) => {
        setPnl(p);
        setInv(i);
        setGstRows(g);
      })
      .catch((e) => toast(e.message, "error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppShell title="Reports & Analytics" subtitle="Profit & Loss, Inventory Valuation, and GST Summaries">
      <div className="flex justify-end gap-2.5 mb-6 no-print">
        <button
          onClick={() => exportToCSV("gst-summary.csv", gstRows)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700"
        >
          <Download className="w-4 h-4" /> Export GST CSV
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-navy-900 text-white text-sm font-semibold"
        >
          <Printer className="w-4 h-4" /> Print / PDF
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d space-y-3">
          <h2 className="text-base font-bold text-slate-900">Profit & Loss Summary</h2>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Gross Revenue</span><span className="font-semibold">{formatINR(pnl.grossRevenue)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Discounts Given</span><span className="text-amber-600 font-semibold">-{formatINR(pnl.discounts)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Net Revenue</span><span className="font-semibold">{formatINR(pnl.netRevenue)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Cost of Goods Sold</span><span className="font-semibold">{formatINR(pnl.costOfGoodsSold)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">GST Collected</span><span className="font-semibold">{formatINR(pnl.gstCollected)}</span></div>
          <div className="flex justify-between text-lg pt-3 border-t border-slate-100"><span className="font-bold">Net Profit</span><span className="font-extrabold text-emerald-600">{formatINR(pnl.netProfit)}</span></div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d space-y-3">
          <h2 className="text-base font-bold text-slate-900">Inventory Valuation</h2>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Active Products</span><span className="font-semibold">{String(inv.totalProducts ?? 0)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Cost Value</span><span className="font-semibold">{formatINR(inv.totalCostValue as number)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Retail Value</span><span className="font-semibold text-blue-600">{formatINR(inv.totalRetailValue as number)}</span></div>
          <div className="flex justify-between text-lg pt-3 border-t border-slate-100"><span className="font-bold">Potential Profit</span><span className="font-extrabold text-emerald-600">{formatINR(inv.potentialProfit as number)}</span></div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">GST Tax Summary</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3">Tax Slab</th>
              <th className="px-6 py-3 text-right">Taxable Value</th>
              <th className="px-6 py-3 text-right">GST Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {gstRows.map((row) => (
              <tr key={row.gstRate}>
                <td className="px-6 py-3.5 font-bold text-slate-900">{row.gstRate}</td>
                <td className="px-6 py-3.5 text-right">{formatINR(row.taxableValue)}</td>
                <td className="px-6 py-3.5 text-right font-semibold text-blue-600">{formatINR(row.gstAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
