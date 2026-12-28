"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Boxes, Mail, Lock, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { apiRequest, setAuthSession } from "@/lib/api";
import { useToast } from "@/components/ui/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: { email?: string; role?: string } }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setAuthSession(res.token, res.user);
      toast("Welcome back to StockPulse!", "success");
      const role = String(res.user?.role || "").toLowerCase();
      const userEmail = String(res.user?.email || "").toLowerCase();
      if (role === "owner" || role === "super_admin" || userEmail === "mohammedtanveer0049@gmail.com") {
        router.push("/admin-dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Sign in failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f4f7fc]">
      {/* Left 3D Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-navy-900 text-white p-12 relative overflow-hidden">
        <div className="hero-orb absolute -top-20 -left-20 w-[440px] h-[440px] rounded-full opacity-70" />
        <Link href="/" className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-glow-blue">
            <Boxes className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">StockPulse</span>
        </Link>

        <div className="relative z-10 max-w-md space-y-5">
          <h2 className="text-4xl font-bold leading-tight">
            One workspace for stock, billing, and business growth.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Sign in to monitor inventory levels, generate GST invoices in seconds, and track daily profit effortlessly.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-2xl font-bold text-white">₹4.8L+</p>
              <p className="text-xs text-slate-300 mt-1">Average monthly sales tracked</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-2xl font-bold text-emerald-400">99.8%</p>
              <p className="text-xs text-slate-300 mt-1">Inventory accuracy rate</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">© {new Date().getFullYear()} StockPulse Business Suite</p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white">
              <Boxes className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold">StockPulse</span>
          </Link>

          <div className="bg-white rounded-3xl p-8 shadow-card-3d border border-slate-100">
            <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
            <p className="text-sm text-slate-500 mt-1">
              Enter your account credentials to continue
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@yourbusiness.in"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-xs font-medium text-blue-600 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative mt-1.5">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-glow-blue hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>

            <p className="text-sm text-center text-slate-500 mt-6">
              New to StockPulse?{" "}
              <Link href="/register" className="text-blue-600 font-semibold hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
