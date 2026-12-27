"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  ReceiptText,
  TrendingUp,
  ShoppingCart,
  Users,
  Truck,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Boxes,
  ShieldCheck,
  UsersRound,
  Wallet,
} from "lucide-react";
import { clearAuthSession, getStoredUser } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Products", icon: Package },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/inventory", label: "Inventory", icon: Warehouse },
  { href: "/billing", label: "Billing / POS", icon: ReceiptText },
  { href: "/cash-register", label: "Cash Register", icon: Wallet },
  { href: "/sales", label: "Sales", icon: TrendingUp },
  { href: "/purchases", label: "Purchases", icon: ShoppingCart },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/suppliers", label: "Suppliers", icon: Truck },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/team", label: "Our Team", icon: UsersRound },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [search, setSearch] = useState("");
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    setUser(getStoredUser());
    setTodayLabel(
      new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    router.push("/login");
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-300 select-none">
      {/* Brand */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-glow-blue shrink-0">
            <Boxes className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <p className="text-sm font-bold text-white tracking-tight">StockPulse</p>
              <p className="text-[10px] text-blue-300/80 uppercase tracking-wider">Business Suite</p>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 items-center justify-center text-slate-300 transition"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_8px_20px_-8px_rgba(37,99,235,0.8)]"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
        {user?.email?.toLowerCase() === "mohammedtanveer0049@gmail.com" && (
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
              pathname === "/admin"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_8px_20px_-8px_rgba(37,99,235,0.8)]"
                : "text-blue-300 hover:bg-white/10 hover:text-white"
            )}
            title={collapsed ? "Admin Portal" : undefined}
          >
            <ShieldCheck className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span className="truncate">Admin Portal</span>}
          </Link>
        )}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f7fc] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-300 sticky top-0 h-screen z-30 no-print",
          collapsed ? "w-[76px]" : "w-[248px]"
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[82vw] h-full shadow-2xl z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 text-slate-300 hover:text-white z-20"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 px-4 lg:px-7 glass-panel border-b border-slate-200/80 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {title || "StockPulse Retail Mart"}
              </p>
              <p className="text-xs text-slate-500 hidden sm:block truncate">
                {subtitle || todayLabel}
              </p>
            </div>
          </div>

          <form onSubmit={handleQuickSearch} className="hidden md:flex items-center flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products, SKU, barcode..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-100/80 border border-slate-200/70 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white transition"
              />
            </div>
          </form>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/notifications"
              className="relative w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:border-blue-200 transition shadow-xs"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </Link>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center shadow-sm">
                {(user?.fullName || "A").charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-slate-900">{user?.fullName || "Business Owner"}</p>
                <p className="text-[10px] font-medium text-blue-600 uppercase tracking-wide">
                  {user?.role || "ADMIN"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-7 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
