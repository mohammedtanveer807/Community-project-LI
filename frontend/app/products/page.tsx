"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Download,
  Edit3,
  Trash2,
  Package,
  X,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TiltCard3D } from "@/components/ui/TiltCard3D";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import { exportToCSV, formatINR } from "@/lib/utils";
import type { Category, Product, Supplier } from "@/types";

export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    barcode: "",
    categoryId: "",
    supplierId: "",
    brand: "",
    description: "",
    purchasePrice: "0",
    sellingPrice: "0",
    gstRate: "18",
    currentStock: "0",
    minStockLevel: "10",
    unit: "pcs",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ size: "100" });
      if (search.trim()) qs.set("search", search.trim());
      if (categoryFilter) qs.set("categoryId", categoryFilter);

      const [prodPage, cats, sups] = await Promise.all([
        apiRequest<{ content: Product[] }>(`/products?${qs.toString()}`),
        apiRequest<Category[]>("/categories"),
        apiRequest<Supplier[]>("/suppliers"),
      ]);
      setProducts(prodPage.content || []);
      setCategories(cats || []);
      setSuppliers(sups || []);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      sku: `SKU-${Math.floor(10000 + Math.random() * 90000)}`,
      barcode: "",
      categoryId: categories[0]?.id || "",
      supplierId: "",
      brand: "",
      description: "",
      purchasePrice: "",
      sellingPrice: "",
      gstRate: "18",
      currentStock: "0",
      minStockLevel: "10",
      unit: "pcs",
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode || "",
      categoryId: p.category?.id || "",
      supplierId: p.supplier?.id || "",
      brand: p.brand || "",
      description: p.description || "",
      purchasePrice: String(p.purchasePrice),
      sellingPrice: String(p.sellingPrice),
      gstRate: String(p.gstRate),
      currentStock: String(p.currentStock),
      minStockLevel: String(p.minStockLevel),
      unit: p.unit,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      sku: form.sku,
      barcode: form.barcode || null,
      categoryId: form.categoryId,
      supplierId: form.supplierId || null,
      brand: form.brand,
      description: form.description,
      purchasePrice: Number(form.purchasePrice || 0),
      sellingPrice: Number(form.sellingPrice || 0),
      gstRate: Number(form.gstRate || 0),
      currentStock: Number(form.currentStock || 0),
      minStockLevel: Number(form.minStockLevel || 0),
      unit: form.unit || "pcs",
    };

    try {
      if (editing) {
        await apiRequest(`/products/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast("Product updated", "success");
      } else {
        await apiRequest("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast("Product added", "success");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save product", "error");
    }
  };

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await apiRequest(`/products/${p.id}`, { method: "DELETE" });
      toast("Product deleted", "success");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleExport = () => {
    exportToCSV(
      "products.csv",
      products.map((p) => ({
        Name: p.name,
        SKU: p.sku,
        Barcode: p.barcode || "",
        Category: p.category?.name || "",
        Brand: p.brand || "",
        PurchasePrice: p.purchasePrice,
        SellingPrice: p.sellingPrice,
        GST: `${p.gstRate}%`,
        Stock: p.currentStock,
        MinStock: p.minStockLevel,
        Unit: p.unit,
      }))
    );
  };

  const stockBadge = (p: Product) => {
    if (p.currentStock === 0) return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">Out of Stock</span>;
    if (p.currentStock <= p.minStockLevel) return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700">Low Stock</span>;
    return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">In Stock</span>;
  };

  return (
    <AppShell title="Product Catalog" subtitle="Manage items, pricing, GST rates, and stock levels">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadData();
            }}
            className="relative flex-1 min-w-[220px] max-w-sm"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, barcode..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </form>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1">
            <button
              onClick={() => setView("grid")}
              className={`p-1.5 rounded-lg ${view === "grid" ? "bg-blue-600 text-white" : "text-slate-500"}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("table")}
              className={`p-1.5 rounded-lg ${view === "table" ? "bg-blue-600 text-white" : "text-slate-500"}`}
              aria-label="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-glow-blue hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-52 rounded-2xl bg-white/70 animate-pulse border border-slate-100" />
          ))}
        </div>
      ) : view === "grid" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((p) => (
            <TiltCard3D
              key={p.id}
              maxTilt={7}
              className="bg-white rounded-3xl p-5 border border-slate-100 shadow-card-3d flex flex-col justify-between"
            >
              <div>
                <div className="h-28 rounded-2xl bg-gradient-to-br from-slate-100 via-blue-50/70 to-indigo-50 flex items-center justify-center mb-4 relative overflow-hidden">
                  <Package className="w-10 h-10 text-blue-500/70" />
                  <span className="absolute top-2.5 right-2.5">{stockBadge(p)}</span>
                  <span className="absolute bottom-2 left-2.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 text-slate-700 border border-slate-200/70">
                    GST {p.gstRate}%
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide">
                  {p.category?.name}
                </p>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5 line-clamp-2">{p.name}</h3>
                <p className="text-xs text-slate-400 mt-1">SKU: {p.sku}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-lg font-extrabold text-slate-900">{formatINR(p.sellingPrice)}</p>
                  <p className="text-[11px] text-slate-500">
                    {p.currentStock} {p.unit} available
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="p-2 rounded-xl hover:bg-blue-50 text-slate-500 hover:text-blue-600"
                    aria-label="Edit product"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    className="p-2 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-600"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </TiltCard3D>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card-3d overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">SKU</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Purchase</th>
                <th className="px-4 py-3.5 text-right">Selling</th>
                <th className="px-4 py-3.5 text-right">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{p.name}</td>
                  <td className="px-4 py-3.5 text-slate-500">{p.sku}</td>
                  <td className="px-4 py-3.5 text-slate-600">{p.category?.name}</td>
                  <td className="px-4 py-3.5 text-right text-slate-600">{formatINR(p.purchasePrice)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">{formatINR(p.sellingPrice)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold">{p.currentStock} {p.unit}</td>
                  <td className="px-4 py-3.5">{stockBadge(p)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-slate-500 hover:text-blue-600"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(p)} className="p-1.5 text-slate-500 hover:text-red-600 ml-1"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                {editing ? "Edit Product" : "Add New Product"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600">Product Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 flex items-center justify-between">
                  <span>SKU *</span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sku: `SKU-${Math.floor(10000 + Math.random() * 90000)}` })}
                    className="text-blue-600 inline-flex items-center gap-1 text-[11px]"
                  >
                    <RefreshCw className="w-3 h-3" /> Generate
                  </button>
                </label>
                <input
                  required
                  disabled={!!editing}
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Barcode</label>
                <input
                  value={form.barcode}
                  onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Category *</label>
                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Supplier</label>
                <select
                  value={form.supplierId}
                  onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="">None</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Purchase Price (₹) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.purchasePrice}
                  onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Selling Price (₹) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">GST Rate (%)</label>
                <select
                  value={form.gstRate}
                  onChange={(e) => setForm({ ...form, gstRate: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="0">0%</option>
                  <option value="5">5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                  <option value="28">28%</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Unit</label>
                <input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              {!editing && (
                <div>
                  <label className="text-xs font-semibold text-slate-600">Initial Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={form.currentStock}
                    onChange={(e) => setForm({ ...form, currentStock: e.target.value })}
                    className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-semibold text-slate-600">Min Stock Alert Level</label>
                <input
                  type="number"
                  min="0"
                  value={form.minStockLevel}
                  onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 h-10 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-sm hover:bg-blue-700"
                >
                  {editing ? "Update Product" : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
