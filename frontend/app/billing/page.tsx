"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Printer,
  Package,
  Barcode,
  PauseCircle,
  PlayCircle,
  X,
  CheckCircle2,
  Boxes,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest, getStoredUser } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import type { Category, Customer, Product, Sale } from "@/types";

interface CartItem {
  product: Product & { mrp?: number };
  quantity: number;
}

interface HeldBill {
  id: string;
  holdRef: string;
  customerId?: string;
  items: { productId: string; productName: string; quantity: number }[];
  discountAmount: number;
  createdAt: string;
}

export default function BillingPage() {
  const { toast } = useToast();
  const searchRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState<(Product & { mrp?: number })[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CASH" | "DEBIT_CARD" | "CREDIT_CARD" | "BANK_TRANSFER" | "SPLIT">("CASH");
  const [cashReceived, setCashReceived] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completedSale, setCompletedSale] = useState<(Sale & { amountReceived?: number; changeReturned?: number; cashierName?: string }) | null>(null);
  const [receiptMode, setReceiptMode] = useState<"thermal" | "a4">("thermal");
  const [heldBills, setHeldBills] = useState<HeldBill[]>([]);
  const [heldModalOpen, setHeldModalOpen] = useState(false);

  const loadProducts = async () => {
    const [p, c, cat, hb] = await Promise.all([
      apiRequest<{ content: (Product & { mrp?: number })[] }>("/products?size=100"),
      apiRequest<Customer[]>("/customers"),
      apiRequest<Category[]>("/categories"),
      apiRequest<HeldBill[]>("/pos/held-bills").catch(() => []),
    ]);
    setProducts(p.content || []);
    setCustomers(c || []);
    setCategories(cat || []);
    setHeldBills(hb || []);
  };

  useEffect(() => {
    loadProducts().catch((e) => toast(e.message, "error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcuts: F2 Search, F4 Pay, F8 Hold, F9 Held Bills, Esc Close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        if (cart.length > 0 && !completedSale) handleCheckout();
      } else if (e.key === "F8") {
        e.preventDefault();
        if (cart.length > 0) handleHoldBill();
      } else if (e.key === "F9") {
        e.preventDefault();
        setHeldModalOpen(true);
      } else if (e.key === "Escape") {
        setHeldModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesCat = activeCategory === "ALL" || p.category?.id === activeCategory;
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.barcode || "").toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const addToCart = (p: Product & { mrp?: number }) => {
    if (p.currentStock <= 0) {
      toast(`${p.name} is out of stock`, "warning");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === p.id);
      if (existing) {
        if (existing.quantity >= p.currentStock) {
          toast("Maximum available stock reached", "warning");
          return prev;
        }
        return prev.map((i) => (i.product.id === p.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { product: p, quantity: 1 }];
    });
  };

  // USB Barcode Scanner Enter handler
  const handleBarcodeEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const code = search.trim().toLowerCase();
    if (!code) return;
    const exact = products.find(
      (p) => (p.barcode || "").toLowerCase() === code || p.sku.toLowerCase() === code
    );
    if (exact) {
      e.preventDefault();
      addToCart(exact);
      setSearch("");
      toast(`Scanned: ${exact.name}`, "success");
    }
  };

  const subtotal = cart.reduce((s, i) => s + Number(i.product.sellingPrice) * i.quantity, 0);
  const gstAmount = cart.reduce(
    (s, i) => s + (Number(i.product.sellingPrice) * i.quantity * Number(i.product.gstRate)) / 100,
    0
  );
  const discountNum = Math.max(0, Number(discount) || 0);
  const grandTotal = Math.max(0, subtotal - discountNum + gstAmount);
  const cashRecNum = Number(cashReceived) || grandTotal;
  const changeReturned = paymentMethod === "CASH" ? Math.max(0, cashRecNum - grandTotal) : 0;

  const handleHoldBill = async () => {
    if (!cart.length) return;
    try {
      const held = await apiRequest<HeldBill>("/pos/held-bills", {
        method: "POST",
        body: JSON.stringify({
          customerId: customerId || undefined,
          discountAmount: discountNum,
          items: cart.map((i) => ({ productId: i.product.id, productName: i.product.name, quantity: i.quantity })),
        }),
      });
      setHeldBills((prev) => [held, ...prev]);
      setCart([]);
      setDiscount("0");
      toast(`Bill held (${held.holdRef})`, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not hold bill", "error");
    }
  };

  const retrieveHeld = async (hb: HeldBill) => {
    const restored: CartItem[] = [];
    hb.items.forEach((it) => {
      const prod = products.find((p) => p.id === it.productId);
      if (prod && prod.currentStock > 0) {
        restored.push({ product: prod, quantity: Math.min(it.quantity, prod.currentStock) });
      }
    });
    setCart(restored);
    setCustomerId(hb.customerId || "");
    setDiscount(String(hb.discountAmount || 0));
    await apiRequest(`/pos/held-bills/${hb.id}`, { method: "DELETE" }).catch(() => {});
    setHeldBills((prev) => prev.filter((x) => x.id !== hb.id));
    setHeldModalOpen(false);
    toast(`Restored ${hb.holdRef}`, "success");
  };

  const handleCheckout = async () => {
    if (!cart.length) return;
    if (paymentMethod === "CASH" && cashReceived && Number(cashReceived) < grandTotal) {
      toast("Cash received is less than grand total", "warning");
      return;
    }
    setSubmitting(true);
    try {
      const sale = await apiRequest<Sale>("/sales", {
        method: "POST",
        body: JSON.stringify({
          customerId: customerId || null,
          items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity, discountAmount: 0 })),
          discountAmount: discountNum,
          paymentMethod,
          paymentStatus: "PAID",
        }),
      });
      const cashier = getStoredUser();
      setCompletedSale({
        ...sale,
        amountReceived: paymentMethod === "CASH" ? cashRecNum : sale.totalAmount,
        changeReturned,
        cashierName: cashier?.fullName || "Cashier",
      });
      setCart([]);
      setDiscount("0");
      setCashReceived("");
      toast(`Invoice ${sale.invoiceNumber} completed!`, "success");
      loadProducts();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Checkout failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Supermarket POS Terminal" subtitle="F2 Search · F4 Pay · F8 Hold Bill · F9 Retrieve Held">
      <div className="grid lg:grid-cols-12 gap-5">
        {/* LEFT SECTION — Fast Scanner, Categories & Products */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3.5 no-print">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Barcode className="w-5 h-5 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchRef}
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleBarcodeEnter}
                placeholder="Scan barcode or search product / SKU (F2)..."
                className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-blue-200 shadow-xs text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/35"
              />
            </div>
            <button
              type="button"
              onClick={() => setHeldModalOpen(true)}
              className="h-12 px-4 rounded-2xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 inline-flex items-center gap-2 hover:border-blue-300 shrink-0"
            >
              <PlayCircle className="w-4 h-4 text-amber-500" />
              Held ({heldBills.length})
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveCategory("ALL")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
                activeCategory === "ALL" ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              All Items
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
                  activeCategory === c.id ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5 max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addToCart(p)}
                disabled={p.currentStock === 0}
                className="text-left bg-white rounded-2xl p-3.5 border border-slate-200/80 hover:border-blue-400 hover:shadow-md transition disabled:opacity-45 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.currentStock === 0
                          ? "bg-red-100 text-red-700"
                          : p.currentStock <= p.minStockLevel
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {p.currentStock === 0 ? "Out" : `${p.currentStock} ${p.unit}`}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 line-clamp-1">{p.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {p.sku} · GST {p.gstRate}%
                  </p>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold text-blue-600">{formatINR(p.sellingPrice)}</span>
                    {p.mrp && p.mrp > p.sellingPrice && (
                      <span className="text-[11px] text-slate-400 line-through">{formatINR(p.mrp)}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-blue-600">+ Add</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT SECTION — Cart OR Clean Printable Receipt */}
        <div className="lg:col-span-5 xl:col-span-4">
          {completedSale ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between no-print">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" /> Payment Complete
                </span>
                <div className="flex bg-white border border-slate-200 rounded-xl p-0.5 text-xs font-semibold">
                  <button
                    onClick={() => setReceiptMode("thermal")}
                    className={`px-2.5 py-1 rounded-lg ${receiptMode === "thermal" ? "bg-blue-600 text-white" : "text-slate-600"}`}
                  >
                    80mm
                  </button>
                  <button
                    onClick={() => setReceiptMode("a4")}
                    className={`px-2.5 py-1 rounded-lg ${receiptMode === "a4" ? "bg-blue-600 text-white" : "text-slate-600"}`}
                  >
                    A4
                  </button>
                </div>
              </div>

              {/* Clean Supermarket Receipt */}
              <div
                className={`bg-white rounded-2xl border border-slate-200 p-5 mx-auto font-mono text-slate-900 shadow-card-3d ${
                  receiptMode === "thermal" ? "max-w-[320px] text-[11px]" : "w-full text-xs"
                }`}
              >
                <div className="text-center border-b border-dashed border-slate-300 pb-3 mb-3">
                  <div className="flex items-center justify-center gap-1.5 font-sans font-extrabold text-base">
                    <Boxes className="w-4 h-4 text-blue-600" /> STOCKPULSE
                  </div>
                  <p className="font-sans text-[10px] font-bold tracking-widest text-slate-500">INNOVEXA RETAIL SUITE</p>
                  <p className="text-[10px] mt-1">42 MG Road, Indiranagar, Bengaluru</p>
                  <p className="text-[10px]">GSTIN: 29AABCS1429B1Z1</p>
                </div>

                <div className="space-y-0.5 border-b border-dashed border-slate-300 pb-2 mb-2 text-[10px]">
                  <div className="flex justify-between"><span>Invoice:</span><strong>{completedSale.invoiceNumber}</strong></div>
                  <div className="flex justify-between"><span>Date:</span><span>{new Date(completedSale.saleDate).toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between"><span>Cashier:</span><span>{completedSale.cashierName || "Staff"}</span></div>
                  <div className="flex justify-between"><span>Customer:</span><span>{completedSale.customerName}</span></div>
                </div>

                <table className="w-full text-[10px] mb-2">
                  <thead className="border-b border-slate-300">
                    <tr>
                      <th className="text-left py-1">Item</th>
                      <th className="text-right py-1">Qty</th>
                      <th className="text-right py-1">GST</th>
                      <th className="text-right py-1">Amt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedSale.items.map((it, i) => (
                      <tr key={i} className="border-b border-dotted border-slate-200">
                        <td className="py-1 pr-1">{it.productName}</td>
                        <td className="py-1 text-right">{it.quantity}</td>
                        <td className="py-1 text-right">{it.gstRate}%</td>
                        <td className="py-1 text-right font-semibold">{formatINR(it.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[11px]">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(completedSale.subtotal)}</span></div>
                  <div className="flex justify-between"><span>Discount</span><span>-{formatINR(completedSale.discountAmount)}</span></div>
                  <div className="flex justify-between"><span>GST</span><span>{formatINR(completedSale.gstAmount)}</span></div>
                  <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-300">
                    <span>GRAND TOTAL</span><span>{formatINR(completedSale.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-[10px]"><span>Payment ({completedSale.paymentMethod})</span><span>{formatINR(completedSale.amountReceived)}</span></div>
                  {completedSale.changeReturned ? (
                    <div className="flex justify-between text-[10px] font-bold"><span>Change Returned</span><span>{formatINR(completedSale.changeReturned)}</span></div>
                  ) : null}
                </div>

                <p className="text-center text-[10px] mt-4 pt-2 border-t border-dashed border-slate-300 font-sans">
                  Thank you for shopping with StockPulse!
                </p>
              </div>

              <div className="flex gap-2 no-print">
                <button onClick={() => window.print()} className="flex-1 h-11 rounded-xl bg-navy-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
                  <Printer className="w-4 h-4" /> Print / PDF
                </button>
                <button onClick={() => setCompletedSale(null)} className="flex-1 h-11 rounded-xl bg-white border border-slate-200 text-sm font-semibold">
                  New Bill
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-card-3d sticky top-20 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" /> Current Bill
                </h2>
                <button
                  type="button"
                  onClick={handleHoldBill}
                  disabled={!cart.length}
                  className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1 disabled:opacity-40"
                >
                  <PauseCircle className="w-4 h-4" /> Hold (F8)
                </button>
              </div>

              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-slate-50"
              >
                <option value="">Walk-in Customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}
              </select>

              <div className="max-h-[240px] overflow-y-auto space-y-2 pr-1">
                {cart.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-8">Scan barcode or tap items to begin checkout</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 truncate">{item.product.name}</p>
                        <p className="text-[10px] text-slate-500">
                          {formatINR(item.product.sellingPrice)} × {item.quantity} · GST {item.product.gstRate}%
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setCart((c) => c.map((x) => x.product.id === item.product.id ? { ...x, quantity: x.quantity - 1 } : x).filter((x) => x.quantity > 0))} className="w-6 h-6 rounded-lg bg-white border flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                        <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                        <button onClick={() => addToCart(item.product)} className="w-6 h-6 rounded-lg bg-white border flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                        <button onClick={() => setCart((c) => c.filter((x) => x.product.id !== item.product.id))} className="text-red-500 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500">Discount (₹)</label>
                  <input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-1 w-full h-9 px-3 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500">Payment Mode</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)} className="mt-1 w-full h-9 px-2 rounded-xl border border-slate-200 text-sm">
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="DEBIT_CARD">Debit Card</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="SPLIT">Split</option>
                  </select>
                </div>
              </div>

              {paymentMethod === "CASH" && cart.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Cash Received (₹)</label>
                    <input type="number" min="0" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} placeholder={String(grandTotal.toFixed(0))} className="mt-1 w-full h-9 px-3 rounded-xl border border-slate-200 text-sm font-bold" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Change Returned</label>
                    <div className="mt-1 h-9 px-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center text-sm font-extrabold text-emerald-700">
                      {formatINR(changeReturned)}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1 text-sm pt-2 border-t border-slate-100">
                <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
                <div className="flex justify-between text-slate-500"><span>Discount</span><span>-{formatINR(discountNum)}</span></div>
                <div className="flex justify-between text-slate-500"><span>GST</span><span>{formatINR(gstAmount)}</span></div>
                <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-1">
                  <span>Grand Total</span><span className="text-blue-600">{formatINR(grandTotal)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={submitting || !cart.length}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-glow-blue disabled:opacity-50"
              >
                {submitting ? "Processing..." : `Pay & Print Receipt (F4) · ${formatINR(grandTotal)}`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Held Bills Modal (F9) */}
      {heldModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Held Bills (F9)</h2>
              <button onClick={() => setHeldModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            {heldBills.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No held bills right now.</p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {heldBills.map((hb) => (
                  <div key={hb.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{hb.holdRef}</p>
                      <p className="text-xs text-slate-500">{hb.items.length} item(s)</p>
                    </div>
                    <button onClick={() => retrieveHeld(hb)} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
