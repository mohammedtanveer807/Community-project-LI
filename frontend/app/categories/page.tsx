"use client";

import React, { useEffect, useState } from "react";
import { Plus, Tags, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TiltCard3D } from "@/components/ui/TiltCard3D";
import { useToast } from "@/components/ui/ToastProvider";
import { apiRequest } from "@/lib/api";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#2563EB");

  const load = () =>
    apiRequest<Category[]>("/categories")
      .then(setCategories)
      .catch((e) => toast(e.message, "error"));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/categories", {
        method: "POST",
        body: JSON.stringify({ name, description, color }),
      });
      setName("");
      setDescription("");
      toast("Category created", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to create category", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await apiRequest(`/categories/${id}`, { method: "DELETE" });
      toast("Category removed", "success");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Cannot delete category in use", "error");
    }
  };

  return (
    <AppShell title="Categories" subtitle="Organize your product catalog by department">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-card-3d h-fit space-y-4">
          <h2 className="text-base font-bold text-slate-900">Add Category</h2>
          <div>
            <label className="text-xs font-semibold text-slate-600">Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Snacks"
              className="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full p-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Accent Color</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="mt-1 h-10 w-20 rounded-lg border border-slate-200 cursor-pointer"
            />
          </div>
          <button
            type="submit"
            className="w-full h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Category
          </button>
        </form>

        <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
          {categories.map((c) => (
            <TiltCard3D
              key={c.id}
              maxTilt={6}
              className="bg-white rounded-3xl p-5 border border-slate-100 shadow-card-3d"
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm"
                  style={{ backgroundColor: c.color || "#2563EB" }}
                >
                  <Tags className="w-5 h-5" />
                </div>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-4">{c.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{c.description || "Product group"}</p>
            </TiltCard3D>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
