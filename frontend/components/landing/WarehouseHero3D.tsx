"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Package,
  ShieldCheck,
  AlertTriangle,
  IndianRupee,
  Boxes,
  ArrowUpRight,
} from "lucide-react";

export function WarehouseHero3D() {
  const [tilt, setTilt] = useState({ x: 8, y: -12 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: 8 - py * 14, y: -10 + px * 16 });
  };

  const onLeave = () => setTilt({ x: 8, y: -12 });

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative w-full h-[460px] sm:h-[520px] flex items-center justify-center perspective-1200 select-none"
    >
      {/* Ambient glows */}
      <div className="hero-orb absolute w-[420px] h-[420px] rounded-full -top-10 right-6 animate-pulse-soft pointer-events-none" />
      <div
        className="absolute w-[320px] h-[320px] rounded-full bottom-0 left-8 pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(16,185,129,0.18), transparent 70%)",
          filter: "blur(45px)",
        }}
      />

      {/* Main 3D tilted dashboard + warehouse stage */}
      <motion.div
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
        className="relative w-full max-w-[540px] preserve-3d"
      >
        {/* Central floating Glass Dashboard Preview */}
        <div className="glass-dark rounded-3xl p-6 shadow-[0_40px_90px_-25px_rgba(7,13,29,0.55)] border border-white/15 text-white">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Boxes className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-blue-200/80 font-medium">StockPulse Live</p>
                <p className="text-sm font-semibold">Retail Command Center</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              In Sync
            </span>
          </div>

          {/* Mini KPI Row */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <p className="text-[11px] text-slate-300">Monthly Sales</p>
              <p className="text-lg font-bold mt-0.5 flex items-center">
                <IndianRupee className="w-3.5 h-3.5 mr-0.5 text-blue-300" />
                4.82L
              </p>
              <span className="text-[10px] text-emerald-300 flex items-center gap-0.5 mt-1">
                <ArrowUpRight className="w-3 h-3" /> +18.4%
              </span>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <p className="text-[11px] text-slate-300">Active Stock</p>
              <p className="text-lg font-bold mt-0.5">1,284</p>
              <span className="text-[10px] text-blue-300 mt-1 block">5 categories</span>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <p className="text-[11px] text-slate-300">Stock Value</p>
              <p className="text-lg font-bold mt-0.5 flex items-center">
                <IndianRupee className="w-3.5 h-3.5 mr-0.5 text-emerald-300" />
                12.6L
              </p>
              <span className="text-[10px] text-emerald-300 mt-1 block">Healthy</span>
            </div>
          </div>

          {/* 3D Animated Bars Chart */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-200">Revenue Velocity</span>
              <span className="text-[11px] text-blue-300">Last 7 days</span>
            </div>
            <div className="flex items-end justify-between gap-2.5 h-28 px-1">
              {[42, 68, 55, 84, 72, 95, 88].map((h, idx) => (
                <motion.div
                  key={idx}
                  initial={{ height: 12 }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 0.9, delay: 0.1 + idx * 0.08, ease: "easeOut" }}
                  className="flex-1 rounded-t-lg relative group"
                  style={{
                    background:
                      idx === 5
                        ? "linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)"
                        : "linear-gradient(180deg, rgba(96,165,250,0.65) 0%, rgba(37,99,235,0.25) 100%)",
                    boxShadow: idx === 5 ? "0 0 22px rgba(59,130,246,0.55)" : "none",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Floating 3D Product Crate — Top Right */}
        <div
          className="hidden sm:flex absolute -top-10 -right-8 w-44 glass-panel rounded-2xl p-3.5 shadow-card-3d items-center gap-3 animate-float"
          style={{ transform: "translateZ(56px)" }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Net Margin
            </p>
            <p className="text-sm font-bold text-slate-900">+28.6%</p>
          </div>
        </div>

        {/* Floating 3D Inventory Box — Bottom Left */}
        <div
          className="hidden sm:flex absolute -bottom-8 -left-10 w-52 glass-panel rounded-2xl p-3.5 shadow-card-3d items-center gap-3 animate-float-delayed"
          style={{ transform: "translateZ(64px)" }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-900">Smart Restock Alert</p>
            <p className="text-[11px] text-slate-500">4 items need reorder</p>
          </div>
        </div>

        {/* Floating 3D Warehouse Cube — Top Left */}
        <div
          className="hidden md:flex absolute -top-8 -left-8 w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900 items-center justify-center text-white shadow-[0_20px_40px_-10px_rgba(37,99,235,0.6)] animate-float-delayed border border-white/25"
          style={{ transform: "translateZ(72px) rotate(-10deg)" }}
        >
          <Package className="w-7 h-7" />
        </div>

        {/* Floating Security Badge — Bottom Right */}
        <div
          className="hidden sm:flex absolute -bottom-6 -right-4 glass-panel rounded-2xl px-4 py-2.5 shadow-card-3d items-center gap-2 animate-float"
          style={{ transform: "translateZ(48px)" }}
        >
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-semibold text-slate-800">GST Ready Billing</span>
        </div>
      </motion.div>
    </div>
  );
}
