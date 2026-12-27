"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Boxes, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/components/ui/ToastProvider";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest<string>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(true);
      toast("Reset instructions sent!", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not process request", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f7fc] grid-bg p-6">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-card-3d border border-slate-100">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white">
            <Boxes className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold">StockPulse</span>
        </div>

        {sent ? (
          <div className="text-center py-4 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h1 className="text-xl font-bold text-slate-900">Check your inbox</h1>
            <p className="text-sm text-slate-500">
              We have prepared password recovery instructions for <strong>{email}</strong>.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline mt-4"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-slate-900">Reset password</h1>
            <p className="text-sm text-slate-500 mt-1">
              Enter your registered email address to receive recovery steps.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.in"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-glow-blue flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Send Instructions
              </button>
            </form>
            <div className="mt-6 text-center">
              <Link href="/login" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
