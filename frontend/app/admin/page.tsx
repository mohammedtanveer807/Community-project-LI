"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  Activity,
  ShieldBan,
  UserPlus,
  Search,
  Trash2,
  Ban,
  CheckCircle2,
  Radio,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { TiltCard3D } from "@/components/ui/TiltCard3D";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest, getStoredUser } from "@/lib/api";
import { formatDate } from "@/lib/utils";

const SUPER_ADMIN_EMAIL = "mohammedtanveer0049@gmail.com";

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  registeredAt?: string;
  lastLoginAt?: string;
  accountStatus: "ACTIVE" | "BLOCKED";
  loginStatus: "ONLINE" | "OFFLINE";
  isProtectedAdmin?: boolean;
}

interface ActivityRow {
  id: string;
  activityType: string;
  details?: string;
  createdAt: string;
  user?: { email?: string; fullName?: string } | null;
}

interface AdminDashboardData {
  totalRegisteredUsers: number;
  currentlyLoggedInUsers: number;
  activeSessions: number;
  blockedUsers: number;
  newRegistrations: number;
  recentActivity: ActivityRow[];
}

export default function AdminPortalPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<{ email?: string; role?: string } | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ONLINE" | "BLOCKED">("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const isSuperAdmin =
    currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  const loadData = async () => {
    try {
      const [d, u] = await Promise.all([
        apiRequest<AdminDashboardData>("/admin/dashboard"),
        apiRequest<AdminUserRow[]>("/admin/users"),
      ]);
      setDashboard(d);
      setUsers(u || []);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Unable to load admin data", "error");
    }
  };

  useEffect(() => {
    const u = getStoredUser();
    setCurrentUser(u);
    setCheckedAuth(true);
    if (u?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...users]
      .filter((u) => {
        const matchQ =
          !q ||
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q);
        const matchS =
          statusFilter === "ALL" ||
          (statusFilter === "BLOCKED" && u.accountStatus === "BLOCKED") ||
          (statusFilter === "ONLINE" && u.loginStatus === "ONLINE");
        return matchQ && matchS;
      })
      .sort((a, b) => {
        const ta = new Date(a.registeredAt || 0).getTime();
        const tb = new Date(b.registeredAt || 0).getTime();
        return sortOrder === "desc" ? tb - ta : ta - tb;
      });
  }, [users, search, statusFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pagedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  const handleBlock = async (u: AdminUserRow) => {
    if (!confirm(`Block "${u.fullName}" (${u.email})? Their active sessions will be invalidated.`)) return;
    try {
      await apiRequest(`/admin/users/${u.id}/block`, { method: "PATCH" });
      toast(`Blocked ${u.email}`, "success");
      loadData();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Block failed", "error");
    }
  };

  const handleUnblock = async (u: AdminUserRow) => {
    try {
      await apiRequest(`/admin/users/${u.id}/unblock`, { method: "PATCH" });
      toast(`Unblocked ${u.email}`, "success");
      loadData();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Unblock failed", "error");
    }
  };

  const handleRemove = async (u: AdminUserRow) => {
    if (!confirm(`Permanently remove "${u.fullName}" (${u.email})? This action cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/users/${u.id}`, { method: "DELETE" });
      toast(`Removed ${u.email}`, "success");
      loadData();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Remove failed", "error");
    }
  };

  if (!checkedAuth) return null;

  if (!isSuperAdmin) {
    return (
      <AppShell title="Admin Portal" subtitle="Restricted access">
        <div className="max-w-lg mx-auto mt-16 bg-white rounded-3xl p-8 border border-red-100 shadow-card-3d text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Access Restricted</h1>
          <p className="text-sm text-slate-600">
            The Admin Portal is strictly restricted to the authorized Super Administrator account.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">
              Back to Dashboard
            </Link>
            <Link href="/login" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
              Sign In
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const statChart = [
    { name: "Registered", count: dashboard?.totalRegisteredUsers ?? 0 },
    { name: "Logged In", count: dashboard?.currentlyLoggedInUsers ?? 0 },
    { name: "Active Sessions", count: dashboard?.activeSessions ?? 0 },
    { name: "Blocked", count: dashboard?.blockedUsers ?? 0 },
    { name: "New (7d)", count: dashboard?.newRegistrations ?? 0 },
  ];

  const kpis = [
    { label: "Total Registered Users", value: dashboard?.totalRegisteredUsers ?? 0, icon: Users, color: "from-blue-600 to-indigo-600" },
    { label: "Currently Logged-in", value: dashboard?.currentlyLoggedInUsers ?? 0, icon: Radio, color: "from-emerald-500 to-teal-600" },
    { label: "Active Sessions", value: dashboard?.activeSessions ?? 0, icon: Activity, color: "from-cyan-500 to-blue-600" },
    { label: "Blocked Accounts", value: dashboard?.blockedUsers ?? 0, icon: ShieldBan, color: "from-rose-500 to-red-600" },
    { label: "New Registrations", value: dashboard?.newRegistrations ?? 0, icon: UserPlus, color: "from-violet-500 to-purple-600" },
  ];

  return (
    <AppShell title="Admin Portal — INNOVEXA" subtitle="Super Administrator user & session management">
      <div className="flex items-center gap-2.5 mb-6">
        <ShieldCheck className="w-6 h-6 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-xs text-slate-500">Protected console for {SUPER_ADMIN_EMAIL}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <TiltCard3D key={k.label} maxTilt={5} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card-3d">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase">{k.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">{k.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${k.color} text-white flex items-center justify-center shadow-sm`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </TiltCard3D>
          );
        })}
      </div>

      {/* Charts + Activity */}
      <div className="grid lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <h2 className="text-base font-bold text-slate-900 mb-4">User & Session Statistics</h2>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d">
          <h2 className="text-base font-bold text-slate-900 mb-4">Recent Login Activity</h2>
          <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
            {(dashboard?.recentActivity || []).length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No recent activity recorded yet.</p>
            ) : (
              dashboard?.recentActivity.map((act) => (
                <div key={act.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{act.activityType}</span>
                    <span className="text-slate-400">{formatDate(act.createdAt)}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5">{act.details || act.user?.email || "—"}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">User Management</h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search name, email, ID..."
                className="h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); setPage(1); }}
              className="h-9 px-3 rounded-xl border border-slate-200 text-sm"
            >
              <option value="ALL">All Status</option>
              <option value="ONLINE">Active / Online</option>
              <option value="BLOCKED">Blocked</option>
            </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
              className="h-9 px-3 rounded-xl border border-slate-200 text-sm"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[920px]">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Email Address</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3">Account Status</th>
                <th className="px-4 py-3">Login Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedUsers.map((u) => {
                const protectedAdmin = u.isProtectedAdmin || u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
                return (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.id.slice(0, 8)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{u.fullName}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(u.registeredAt)}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(u.lastLoginAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        u.accountStatus === "BLOCKED" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {u.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        u.loginStatus === "ONLINE" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                      }`}>
                        {u.loginStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {protectedAdmin ? (
                        <span className="text-xs font-semibold text-blue-600">Protected</span>
                      ) : (
                        <>
                          {u.accountStatus === "BLOCKED" ? (
                            <button onClick={() => handleUnblock(u)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Unblock
                            </button>
                          ) : (
                            <button onClick={() => handleBlock(u)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100">
                              <Ban className="w-3.5 h-3.5" /> Block
                            </button>
                          )}
                          <button onClick={() => handleRemove(u)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100">
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Page {page} of {totalPages} ({filteredUsers.length} users)</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40">Previous</button>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
