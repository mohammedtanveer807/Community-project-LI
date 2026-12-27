"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  IndianRupee,
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  PackageX,
  Users,
  Truck,
  ArrowUpRight,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { TiltCard3D } from "@/components/ui/TiltCard3D";
import { LiveUserStats } from "@/components/dashboard/LiveUserStats";
import { apiRequest } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import type { DashboardSummary, Product } from "@/types";

const COLORS = ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#06B6D4"];

export default function DashboardPage() {
  const [range, setRange] = useState<"7" | "30" | "90">("30");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [salesChart, setSalesChart] = useState<{ date: string; revenue: number; profit: number; orders: number }[]>([]);
  const [topProducts, setTopProducts] = useState<{ name: string; sku: string; unitsSold: number; revenue: number }[]>([]);
  const [categorySales, setCategorySales] = useState<{ category: string; revenue: number }[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - Number(range));
    const qs = `?startDate=${start.toISOString().slice(0, 10)}&endDate=${end.toISOString().slice(0, 10)}`;

    Promise.all([
      apiRequest<DashboardSummary>(`/dashboard/summary${qs}`),
      apiRequest<typeof salesChart>(`/dashboard/sales-chart?days=${range}`),
      apiRequest<typeof topProducts>(`/dashboard/top-products?limit=5`),
      apiRequest<typeof categorySales>(`/dashboard/category-sales`),
      apiRequest<Product[]>(`/inventory/low-stock`),
    ])
      .then(([s, c, t, cat, ls]) => {
        if (!active) return;
        setSummary(s);
        setSalesChart(c);
        setTopProducts(t);
        setCategorySales(cat);
        setLowStock(ls.slice(0, 5));
      })
      .catch((e) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Could not load dashboard metrics");
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [range]);

  const kpis = [
    { label: "Total Revenue", value: formatINR(summary?.totalRevenue), icon: IndianRupee, color: "from-blue-600 to-indigo-600" },
    { label: "Sales Today", value: formatINR(summary?.totalSalesToday), icon: TrendingUp, color: "from-emerald-500 to-teal-600" },
    { label: "Sales This Month", value: formatINR(summary?.totalSalesThisMonth), icon: Calendar, color: "from-indigo-500 to-purple-600" },
    { label: "Inventory Value", value: formatINR(summary?.totalInventoryValue), icon: Package, color: "from-cyan-500 to-blue-600" },
    { label: "Total Orders", value: String(summary?.totalOrders ?? 0), icon: ShoppingBag, color: "from-blue-500 to-sky-600" },
    { label: "Low Stock Alerts", value: String(summary?.lowStockProducts ?? 0), icon: AlertTriangle, color: "from-amber-500 to-orange-500" },
    { label: "Out of Stock", value: String(summary?.outOfStockProducts ?? 0), icon: PackageX, color: "from-rose-500 to-red-600" },
    { label: "Customers / Suppliers", value: `${summary?.totalCustomers ?? 0} / ${summary?.totalSuppliers ?? 0}`, icon: Users, color: "from-slate-700 to-navy-900" },
  ];

  return (
    <AppShell title="Business Dashboard" subtitle="Live overview of sales, stock health, and profitability">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Executive Overview</h1>
          <p className="text-sm text-slate-500">Real-time insights across your retail operations</p>
        </div>
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs">
          {[
            { id: "7", label: "Last 7 Days" },
            { id: "30", label: "Last 30 Days" },
            { id: "90", label: "90 Days" },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setRange(opt.id as "7" | "30" | "90")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                range === opt.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-center justify-between">
          <span>{error}</span>
          <Link href="/login" className="font-semibold underline">Sign in</Link>
        </div>
      )}

      {/* 3D Floating KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <TiltCard3D
              key={k.label}
              maxTilt={6}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {k.label}
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                    {loading ? "..." : k.value}
                  </p>
                </div>
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${k.color} text-white flex items-center justify-center shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </TiltCard3D>
          );
        })}
      </div>

      {/* Live User Activity Counter */}
      <LiveUserStats />

      {/* Charts Row */}
      <div className="grid lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Revenue & Profit Trend</h2>
              <p className="text-xs text-slate-500">Daily comparison over selected period</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <ArrowUpRight className="w-3.5 h-3.5" /> Net Profit: {formatINR(summary?.totalProfit)}
            </span>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChart}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatINR(v as number)} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revGrad)" />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#10B981" strokeWidth={2.5} fill="url(#profGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <h2 className="text-base font-bold text-slate-900">Category-Wise Sales</h2>
          <p className="text-xs text-slate-500 mb-4">Revenue share across product groups</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySales}
                  dataKey="revenue"
                  nameKey="category"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {categorySales.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatINR(v as number)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {categorySales.map((c, idx) => (
              <div key={c.category} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  {c.category}
                </span>
                <span className="font-semibold text-slate-900">{formatINR(c.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Products & Low Stock Alerts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Top-Selling Products</h2>
            <Link href="/products" className="text-xs font-semibold text-blue-600 hover:underline">
              View Catalog
            </Link>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11, fill: "#334155" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatINR(v as number)} />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Low-Stock Alerts</h2>
            <Link href="/inventory" className="text-xs font-semibold text-amber-600 hover:underline">
              Restock Now
            </Link>
          </div>
          <div className="space-y-3">
            {lowStock.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">All products are comfortably stocked.</p>
            ) : (
              lowStock.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      SKU: {p.sku} · Min: {p.minStockLevel} {p.unit}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                      p.currentStock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {p.currentStock === 0 ? "Out of Stock" : `${p.currentStock} left`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
