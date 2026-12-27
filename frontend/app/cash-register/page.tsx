"use client";

import React, { useEffect, useState } from "react";
import {
  Wallet,
  Printer,
  CheckCircle2,
  Clock,
  MinusCircle,
  Lock,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TiltCard3D } from "@/components/ui/TiltCard3D";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/utils";

interface CashRegister {
  id: string;
  cashierName: string;
  openingCash: number;
  cashSales: number;
  upiSales: number;
  cardSales: number;
  cashExpenses: number;
  cashRefunds: number;
  expectedCash: number;
  actualCash?: number;
  cashDifference?: number;
  closingBalance?: number;
  status: "OPEN" | "CLOSED";
  notes?: string;
  openedAt: string;
  closedAt?: string;
}

export default function CashRegisterPage() {
  const { toast } = useToast();
  const [current, setCurrent] = useState<CashRegister | null>(null);
  const [history, setHistory] = useState<CashRegister[]>([]);
  const [openingCash, setOpeningCash] = useState("2000");
  const [expenseAmt, setExpenseAmt] = useState("");
  const [expenseNote, setExpenseNote] = useState("");
  const [actualCash, setActualCash] = useState("");
  const [closeNotes, setCloseNotes] = useState("");

  const load = async () => {
    try {
      const [cur, hist] = await Promise.all([
        apiRequest<CashRegister | null>("/register/current"),
        apiRequest<CashRegister[]>("/register/history"),
      ]);
      setCurrent(cur);
      setHistory(hist || []);
      if (cur && !actualCash) setActualCash(String(cur.expectedCash));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to load register", "error");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpen = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/register/open", {
        method: "POST",
        body: JSON.stringify({ openingCash: Number(openingCash) || 0 }),
      });
      toast("Cash register shift opened!", "success");
      setActualCash("");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not open register", "error");
    }
  };

  const handleExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/register/expense", {
        method: "POST",
        body: JSON.stringify({ amount: Number(expenseAmt) || 0, notes: expenseNote }),
      });
      setExpenseAmt("");
      setExpenseNote("");
      toast("Cash expense recorded", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not record expense", "error");
    }
  };

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm("Close the current cash register shift and finalize daily report?")) return;
    try {
      await apiRequest("/register/close", {
        method: "POST",
        body: JSON.stringify({ actualCash: Number(actualCash) || 0, notes: closeNotes }),
      });
      toast("Shift closed! Daily closing report saved.", "success");
      setCloseNotes("");
      setActualCash("");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not close register", "error");
    }
  };

  const diffPreview = current ? (Number(actualCash) || 0) - Number(current.expectedCash || 0) : 0;

  return (
    <AppShell title="Cash Register & Daily Closing" subtitle="Track cashier shifts, drawer balances, expenses, and closing reports">
      {!current ? (
        <form onSubmit={handleOpen} className="max-w-md bg-white rounded-3xl p-7 border border-slate-100 shadow-card-3d mb-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Open Register Shift</h2>
              <p className="text-xs text-slate-500">Enter starting cash in drawer to begin billing</p>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Opening Cash Balance (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="mt-1 w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-glow-blue"
          >
            Open Shift
          </button>
        </form>
      ) : (
        <div className="space-y-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" /> Shift Open — Cashier: {current.cashierName}
            </span>
            <button onClick={() => window.print()} className="no-print inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold">
              <Printer className="w-4 h-4" /> Print Shift Summary
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
            {[
              { label: "Opening Cash", value: current.openingCash, tone: "text-slate-900" },
              { label: "Cash Sales", value: current.cashSales, tone: "text-emerald-600" },
              { label: "UPI Sales", value: current.upiSales, tone: "text-blue-600" },
              { label: "Card Sales", value: current.cardSales, tone: "text-indigo-600" },
              { label: "Cash Expenses", value: current.cashExpenses, tone: "text-rose-600" },
              { label: "Expected Cash", value: current.expectedCash, tone: "text-blue-700" },
            ].map((item) => (
              <TiltCard3D key={item.label} maxTilt={4} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card-3d">
                <p className="text-[11px] font-semibold uppercase text-slate-500">{item.label}</p>
                <p className={`text-lg font-extrabold mt-1 ${item.tone}`}>{formatINR(item.value)}</p>
              </TiltCard3D>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 no-print">
            <form onSubmit={handleExpense} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d space-y-3.5">
              <h2 className="text-base font-bold flex items-center gap-2">
                <MinusCircle className="w-5 h-5 text-rose-500" /> Record Cash Expense
              </h2>
              <input type="number" min="1" step="0.01" required placeholder="Amount (₹)" value={expenseAmt} onChange={(e) => setExpenseAmt(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
              <input required placeholder="Reason (e.g. packaging tape, tea, delivery)" value={expenseNote} onChange={(e) => setExpenseNote(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" className="h-10 px-5 rounded-xl bg-rose-600 text-white text-sm font-semibold">Deduct Expense</button>
            </form>

            <form onSubmit={handleClose} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d space-y-3.5">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Lock className="w-5 h-5 text-navy-900" /> Close Shift & Reconcile
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Actual Cash Counted (₹)</label>
                  <input type="number" min="0" step="0.01" required value={actualCash} onChange={(e) => setActualCash(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm font-bold" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Difference</label>
                  <div className={`mt-1 h-10 px-3 rounded-xl border flex items-center text-sm font-extrabold ${
                    diffPreview === 0 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : diffPreview < 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-blue-50 border-blue-200 text-blue-700"
                  }`}>
                    {diffPreview > 0 ? "+" : ""}{formatINR(diffPreview)}
                  </div>
                </div>
              </div>
              <input placeholder="Closing notes (optional)" value={closeNotes} onChange={(e) => setCloseNotes(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" className="w-full h-10 rounded-xl bg-navy-900 text-white text-sm font-semibold">Close Shift & Save Report</button>
            </form>
          </div>
        </div>
      )}

      {/* Closing Report History */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <h2 className="text-base font-bold text-slate-900">Shift & Daily Closing History</h2>
        </div>
        <table className="w-full text-sm text-left min-w-[780px]">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-5 py-3">Date</th>
              <th className="px-4 py-3">Cashier</th>
              <th className="px-4 py-3 text-right">Opening</th>
              <th className="px-4 py-3 text-right">Cash Sales</th>
              <th className="px-4 py-3 text-right">UPI / Card</th>
              <th className="px-4 py-3 text-right">Expected</th>
              <th className="px-4 py-3 text-right">Actual</th>
              <th className="px-4 py-3 text-right">Diff</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-400">No shifts recorded yet.</td></tr>
            ) : (
              history.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3 text-slate-500">{formatDate(r.openedAt)}</td>
                  <td className="px-4 py-3 font-semibold">{r.cashierName}</td>
                  <td className="px-4 py-3 text-right">{formatINR(r.openingCash)}</td>
                  <td className="px-4 py-3 text-right text-emerald-600 font-semibold">{formatINR(r.cashSales)}</td>
                  <td className="px-4 py-3 text-right text-blue-600">{formatINR(Number(r.upiSales) + Number(r.cardSales))}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(r.expectedCash)}</td>
                  <td className="px-4 py-3 text-right">{r.actualCash != null ? formatINR(r.actualCash) : "—"}</td>
                  <td className={`px-4 py-3 text-right font-bold ${(r.cashDifference || 0) < 0 ? "text-red-600" : "text-emerald-600"}`}>
                    {r.cashDifference != null ? formatINR(r.cashDifference) : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${r.status === "OPEN" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
