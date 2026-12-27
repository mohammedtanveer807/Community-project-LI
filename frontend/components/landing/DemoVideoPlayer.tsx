"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  BarChart3,
  Package,
  ScanBarcode,
  ReceiptText,
  Wallet,
  BellRing,
  CheckCircle2,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  short: string;
  start: number;
  end: number;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOTAL_SECONDS = 42;

const CHAPTERS: Chapter[] = [
  {
    id: "dashboard",
    title: "1. Smart Business Dashboard",
    short: "Dashboard",
    start: 0,
    end: 7,
    caption: "Track today's revenue, orders, stock alerts, and profit trends live from one clean view.",
    icon: BarChart3,
  },
  {
    id: "catalog",
    title: "2. Supermarket Catalog & Barcodes",
    short: "Products",
    start: 7,
    end: 14,
    caption: "Organize groceries, dairy, beverages, and more across 12 categories with MRP, SKU, and GST rates.",
    icon: Package,
  },
  {
    id: "pos",
    title: "3. Lightning-Fast POS Billing",
    short: "POS Billing",
    start: 14,
    end: 21,
    caption: "Scan barcodes with a USB scanner or search instantly—use F2, F4, F8, and F9 shortcuts to fly through queues.",
    icon: ScanBarcode,
  },
  {
    id: "receipt",
    title: "4. Instant Payment & 80mm Receipt",
    short: "Receipts",
    start: 21,
    end: 28,
    caption: "Calculate change automatically and print crisp 80mm thermal or A4 GST invoices with zero clutter.",
    icon: ReceiptText,
  },
  {
    id: "register",
    title: "5. Cash Register & Daily Closing",
    short: "Register",
    start: 28,
    end: 35,
    caption: "Open cashier shifts, log petty expenses, and reconcile expected vs. actual cash every evening.",
    icon: Wallet,
  },
  {
    id: "alerts",
    title: "6. Low-Stock Alerts & Reports",
    short: "Alerts & Reports",
    start: 35,
    end: 42,
    caption: "Catch low stock before shelves run dry and export daily sales, GST, and profit summaries anytime.",
    icon: BellRing,
  },
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}

export function DemoVideoPlayer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [muted, setMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeChapter =
    CHAPTERS.find((c) => elapsed >= c.start && elapsed < c.end) ??
    CHAPTERS[CHAPTERS.length - 1];

  useEffect(() => {
    if (!isPlaying) return;
    const tickMs = 100;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + (tickMs / 1000) * speed;
        if (next >= TOTAL_SECONDS) {
          return 0; // loop smoothly for demo viewing
        }
        return next;
      });
    }, tickMs);
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const togglePlay = () => {
    setHasStarted(true);
    setIsPlaying((p) => !p);
  };

  const jumpTo = (sec: number) => {
    setHasStarted(true);
    setElapsed(sec);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setHasStarted(true);
    setElapsed(0);
    setIsPlaying(true);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setHasStarted(true);
    setElapsed(val);
  };

  const progressPct = Math.min(100, (elapsed / TOTAL_SECONDS) * 100);

  return (
    <section id="demo-video" className="py-16 lg:py-24 max-w-7xl mx-auto px-5 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-bold uppercase tracking-wider text-blue-700 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Interactive Product Walkthrough
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          See StockPulse in Action
        </h2>
        <p className="text-slate-600 mt-3">
          Watch this quick 42-second guided demo to learn how billing, barcodes, cash closing, and smart stock alerts work together.
        </p>
      </div>

      {/* Video Player Frame */}
      <div
        ref={containerRef}
        className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-slate-950 via-[#0d1d3a] to-slate-900 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.55)] border border-slate-800"
      >
        {/* Top Fake Browser Chrome Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-950/70 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-400/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            <span className="ml-3 hidden sm:inline-block text-xs font-medium text-slate-400">
              StockPulse Guided Demo — {activeChapter.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-[11px] font-semibold text-blue-300">
              <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? "bg-emerald-400 animate-pulse" : "bg-blue-400"}`} />
              {isPlaying ? "PLAYING" : "HD DEMO"}
            </span>
          </div>
        </div>

        {/* Main Animated Video Stage */}
        <div className="relative aspect-[16/9] min-h-[340px] sm:min-h-[420px] flex flex-col justify-between overflow-hidden">
          {/* Subtle animated background glow */}
          <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

          {/* Scene Content */}
          <div className="relative z-10 flex-1 flex items-center justify-center p-5 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.97 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="w-full max-w-4xl"
              >
                {activeChapter.id === "dashboard" && (
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 sm:col-span-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 text-white">
                      <p className="text-[11px] uppercase tracking-wider text-blue-200">Today&apos;s Revenue</p>
                      <p className="text-2xl sm:text-3xl font-extrabold mt-1">₹48,620</p>
                      <p className="text-xs text-emerald-300 mt-1">▲ +18.4% vs yesterday</p>
                    </div>
                    <div className="col-span-6 sm:col-span-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 text-white">
                      <p className="text-[11px] uppercase tracking-wider text-blue-200">Orders Completed</p>
                      <p className="text-2xl sm:text-3xl font-extrabold mt-1">142</p>
                      <p className="text-xs text-blue-200 mt-1">Avg bill: ₹342</p>
                    </div>
                    <div className="col-span-6 sm:col-span-4 rounded-2xl bg-amber-500/20 backdrop-blur-md border border-amber-400/30 p-4 text-white">
                      <p className="text-[11px] uppercase tracking-wider text-amber-200">Low Stock Alerts</p>
                      <p className="text-2xl sm:text-3xl font-extrabold mt-1">3 Items</p>
                      <p className="text-xs text-amber-200 mt-1">Reorder ready</p>
                    </div>
                    <div className="col-span-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold text-white">Weekly Revenue Overview</span>
                        <span className="text-[11px] text-emerald-300 font-semibold">Live Sync</span>
                      </div>
                      <div className="flex items-end gap-2 sm:gap-4 h-28 sm:h-36">
                        {[42, 65, 54, 78, 69, 92, 85].map((h, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ duration: 0.6, delay: idx * 0.08 }}
                            className="flex-1 rounded-t-xl bg-gradient-to-t from-blue-600 to-cyan-400"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeChapter.id === "catalog" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {["Groceries", "Rice & Pulses", "Dairy", "Beverages", "Snacks", "Personal Care"].map((cat, i) => (
                        <motion.span
                          key={cat}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.06 }}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                            i === 0 ? "bg-blue-500 text-white" : "bg-white/10 text-blue-100 border border-white/15"
                          }`}
                        >
                          {cat}
                        </motion.span>
                      ))}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      {[
                        { name: "India Gate Basmati 5kg", sku: "GRC-101", mrp: "₹595", price: "₹520", stock: "42 in stock" },
                        { name: "Amul Taaza Milk 1L", sku: "DRY-204", mrp: "₹58", price: "₹54", stock: "68 in stock" },
                        { name: "Tata Salt Lite 1kg", sku: "GRC-118", mrp: "₹48", price: "₹42", stock: "12 low stock" },
                      ].map((item, idx) => (
                        <motion.div
                          key={item.sku}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.12 }}
                          className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 text-white"
                        >
                          <p className="text-[11px] font-mono text-blue-300">{item.sku}</p>
                          <p className="font-bold mt-1 text-sm sm:text-base">{item.name}</p>
                          <div className="flex items-baseline gap-2 mt-3">
                            <span className="text-xl font-extrabold text-white">{item.price}</span>
                            <span className="text-xs line-through text-slate-400">{item.mrp}</span>
                          </div>
                          <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/20 text-emerald-300 font-semibold">
                            {item.stock}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {activeChapter.id === "pos" && (
                  <div className="grid sm:grid-cols-12 gap-4 items-stretch">
                    <div className="sm:col-span-7 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 text-white relative overflow-hidden">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-blue-200 flex items-center gap-1.5">
                          <ScanBarcode className="w-4 h-4 text-cyan-400" /> USB Barcode Scanner Ready
                        </span>
                        <div className="flex gap-1.5 text-[10px] font-mono">
                          {["F2", "F4", "F8", "F9"].map((k) => (
                            <span key={k} className="px-1.5 py-0.5 rounded bg-white/15 text-blue-100">{k}</span>
                          ))}
                        </div>
                      </div>
                      <div className="relative rounded-xl bg-slate-950/60 border border-cyan-400/30 p-5 text-center">
                        <div className="flex justify-center gap-1 h-16 items-end opacity-90">
                          {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4].map((w, i) => (
                            <div key={i} className="bg-white h-full rounded-[1px]" style={{ width: `${w * 3}px` }} />
                          ))}
                        </div>
                        <motion.div
                          animate={{ y: [0, 64, 0] }}
                          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                          className="absolute left-4 right-4 top-5 h-0.5 bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.95)]"
                        />
                        <p className="mt-3 text-xs font-mono text-cyan-300">8901234567890 → Added to Cart</p>
                      </div>
                    </div>
                    <div className="sm:col-span-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 text-white flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-blue-200 mb-3">Active Cart</p>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between"><span>Basmati Rice 5kg × 2</span><span>₹1,040</span></div>
                          <div className="flex justify-between"><span>Amul Milk 1L × 3</span><span>₹162</span></div>
                          <div className="flex justify-between text-blue-200"><span>GST (5%)</span><span>₹60.10</span></div>
                        </div>
                      </div>
                      <div className="border-t border-white/15 pt-3 mt-4 flex items-center justify-between">
                        <span className="text-sm font-semibold text-blue-100">Grand Total</span>
                        <span className="text-2xl font-extrabold text-emerald-300">₹1,262</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeChapter.id === "receipt" && (
                  <div className="grid sm:grid-cols-12 gap-5 items-center">
                    <div className="sm:col-span-6 space-y-3 text-white">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Payment Recorded
                      </span>
                      <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2 text-sm">
                        <div className="flex justify-between text-blue-100"><span>Amount Payable</span><span className="font-bold text-white">₹1,618</span></div>
                        <div className="flex justify-between text-blue-100"><span>Cash Received</span><span className="font-bold text-white">₹2,000</span></div>
                        <div className="flex justify-between border-t border-white/15 pt-2 text-emerald-300 font-bold">
                          <span>Change Returned</span><span>₹382</span>
                        </div>
                      </div>
                    </div>
                    <motion.div
                      initial={{ y: 26, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="sm:col-span-6 max-w-xs mx-auto w-full rounded-xl bg-white text-slate-900 p-5 font-mono text-xs shadow-2xl"
                    >
                      <p className="text-center font-bold text-sm tracking-wide">STOCKPULSE RETAIL</p>
                      <p className="text-center text-[10px] text-slate-500">80mm Thermal Tax Invoice</p>
                      <div className="border-t border-dashed border-slate-300 my-2.5" />
                      <div className="flex justify-between"><span>Inv: #INV-2026-4812</span><span>CASH</span></div>
                      <div className="border-t border-dashed border-slate-300 my-2.5" />
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>Rice 5kg (x2)</span><span>₹1,040</span></div>
                        <div className="flex justify-between"><span>Cooking Oil 1L</span><span>₹490</span></div>
                        <div className="flex justify-between text-slate-500"><span>GST Included</span><span>₹88</span></div>
                      </div>
                      <div className="border-t border-dashed border-slate-300 my-2.5" />
                      <div className="flex justify-between font-bold text-sm"><span>TOTAL</span><span>₹1,618</span></div>
                      <p className="text-center text-[10px] text-slate-500 mt-3">Thank you for shopping!</p>
                    </motion.div>
                  </div>
                )}

                {activeChapter.id === "register" && (
                  <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 text-white max-w-2xl mx-auto">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-blue-200">End-of-Day Cash Register</p>
                        <p className="text-lg font-bold">Evening Shift Reconciliation</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                        BALANCED
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      {[
                        { label: "Opening Cash", val: "₹5,000" },
                        { label: "Cash Sales", val: "₹18,450" },
                        { label: "Expenses", val: "-₹450" },
                        { label: "Expected Cash", val: "₹23,000" },
                      ].map((row) => (
                        <div key={row.label} className="rounded-xl bg-slate-950/50 border border-white/10 p-3">
                          <p className="text-[11px] text-blue-200">{row.label}</p>
                          <p className="text-base sm:text-lg font-extrabold mt-1">{row.val}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeChapter.id === "alerts" && (
                  <div className="grid sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
                    <div className="rounded-2xl bg-amber-500/15 border border-amber-400/30 p-5 text-white">
                      <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-2">
                        <BellRing className="w-4 h-4" /> Low-Stock Alert Triggered
                      </div>
                      <p className="font-bold text-base">Tata Salt Lite 1kg</p>
                      <p className="text-xs text-amber-100 mt-1">Only 12 units left (Min level: 20)</p>
                      <p className="text-xs font-semibold text-white mt-3 inline-block px-2.5 py-1 rounded-lg bg-amber-500/30">
                        Recommended Restock: +28 units
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-5 text-white">
                      <p className="text-xs uppercase tracking-wider text-blue-200 mb-3">Ready-to-Export Reports</p>
                      <div className="space-y-2 text-xs">
                        {["Daily & Monthly Sales Summary", "GST Tax Filing Breakdown", "Profit & Loss Statement", "Inventory Valuation Sheet"].map((r) => (
                          <div key={r} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Click-to-Play Overlay before first start */}
          {!hasStarted && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play StockPulse demo walkthrough"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/35 backdrop-blur-[2px] group transition hover:bg-slate-950/25"
            >
              <span className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-[0_0_40px_rgba(59,130,246,0.7)] group-hover:scale-110 transition">
                <Play className="w-9 h-9 ml-1 fill-white" />
              </span>
              <span className="mt-4 px-4 py-1.5 rounded-full bg-slate-950/75 border border-white/20 text-white text-sm font-semibold">
                Watch 42s New-User Demo
              </span>
            </button>
          )}

          {/* Subtitle Caption Bar */}
          <div className="relative z-10 px-5 sm:px-8 pb-3 text-center">
            <p className="inline-block px-4 py-1.5 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/10 text-xs sm:text-sm text-slate-100 max-w-2xl">
              {activeChapter.caption}
            </p>
          </div>
        </div>

        {/* Bottom Video Controls */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-950/90 border-t border-white/10 space-y-3">
          {/* Progress Scrubber */}
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={TOTAL_SECONDS}
              step={0.1}
              value={elapsed}
              onChange={handleScrub}
              aria-label="Demo video progress"
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-blue-500"
              style={{
                background: `linear-gradient(to right, #3b82f6 ${progressPct}%, rgba(255,255,255,0.2) ${progressPct}%)`,
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition"
                aria-label={isPlaying ? "Pause demo" : "Play demo"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition"
                aria-label="Restart demo"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition"
                aria-label={muted ? "Unmute" : "Mute"}
                title="Visual walkthrough (captions enabled)"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <span className="text-xs font-mono text-slate-300 ml-1">
                {formatTime(elapsed)} / {formatTime(TOTAL_SECONDS)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 transition"
              >
                {speed}x
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition"
                aria-label="Toggle fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Chapter Jump Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            {CHAPTERS.map((ch) => {
              const Icon = ch.icon;
              const active = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpTo(ch.start)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white/10 text-slate-300 hover:bg-white/20"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{ch.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
