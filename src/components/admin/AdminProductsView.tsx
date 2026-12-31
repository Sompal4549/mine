"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminNav from "@/components/admin/AdminNav";

interface ProductRow {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  stockQty?: number;
  isActive?: boolean;
  tags: string[];
}

function ProductsInner() {
  const [items, setItems] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; label: string }>>([]);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("rings");
  const [newImage, setNewImage] = useState("");
  const [newStock, setNewStock] = useState("2");
  const [newDesc, setNewDesc] = useState("");

  const load = () => {
    const params = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    fetch(`/api/admin/products${params}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(Array.isArray(d.items) ? d.items : []);
        if (Array.isArray(d.categories)) setCategories(d.categories);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        category: newCategory,
        image: newImage,
        stockQty: Number(newStock) || 1,
        description: newDesc,
        tags: [newCategory, "women"],
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewImage("");
      setNewDesc("");
      flash("Product added to catalog");
      load();
    }
  };

  const updateField = async (id: string, patch: Partial<ProductRow>) => {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      flash(`Updated ${id}`);
      load();
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      flash(`Removed ${id}`);
      load();
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-8 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <AdminNav active="products" />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-3xl font-semibold text-[#590f1e]">Products &amp; Inventory ({items.length})</h2>
          <div className="flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, ID, category..." className="h-9 rounded border border-[#decbb0] bg-white px-3 text-xs" />
            <button type="button" onClick={load} className="h-9 rounded bg-[#590f1e] px-3 text-xs font-semibold text-white">Search</button>
          </div>
        </div>

        {toast && (
          <p className="mb-4 flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </p>
        )}

        <form onSubmit={handleCreate} className="mb-6 grid gap-3 rounded-2xl border border-[#e5d4ba] bg-white p-5 sm:grid-cols-6">
          <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="New product title" className="h-9 rounded border border-[#decbb0] px-3 text-xs sm:col-span-2" />
          <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="h-9 rounded border border-[#decbb0] px-2 text-xs">
            {(categories.length > 0 ? categories : [{ id: "rings", label: "Rings" }, { id: "necklaces", label: "Necklaces" }, { id: "earrings", label: "Earrings" }]).map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <input required value={newImage} onChange={(e) => setNewImage(e.target.value)} placeholder="Image /path or https://..." className="h-9 rounded border border-[#decbb0] px-3 text-xs sm:col-span-2" />
          <input type="number" min={0} value={newStock} onChange={(e) => setNewStock(e.target.value)} placeholder="Stock" className="h-9 rounded border border-[#decbb0] px-3 text-xs" />
          <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Short luxury description" className="h-9 rounded border border-[#decbb0] px-3 text-xs sm:col-span-5" />
          <button type="submit" className="inline-flex h-9 items-center justify-center gap-1 rounded bg-[#650D1B] text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-[#e5d4ba] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#efe1c8] bg-[#fffaf0] text-[#590f1e]">
              <tr>
                <th className="p-3">Item</th>
                <th className="p-3">Category</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2e8d7]">
              {items.slice(0, 60).map((it) => (
                <tr key={it.id}>
                  <td className="flex items-center gap-3 p-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-[#f6efe4]">
                      <Image src={it.image} alt={it.title} fill unoptimized className="object-contain p-0.5" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#590f1e]">{it.title}</p>
                      <p className="font-mono text-[10px] text-[#8a6c5d]">{it.id}</p>
                    </div>
                  </td>
                  <td className="p-3 uppercase text-[#6e5245]">{it.category}</td>
                  <td className="p-3">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => updateField(it.id, { stockQty: Math.max(0, (it.stockQty ?? 3) - 1) })} className="h-6 w-6 rounded border border-[#decbb0]">−</button>
                      <span className={`min-w-6 text-center font-bold ${(it.stockQty ?? 3) <= 1 ? "text-amber-700" : "text-[#241B19]"}`}>{it.stockQty ?? 3}</span>
                      <button type="button" onClick={() => updateField(it.id, { stockQty: (it.stockQty ?? 3) + 1 })} className="h-6 w-6 rounded border border-[#decbb0]">+</button>
                    </div>
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => updateField(it.id, { isActive: it.isActive === false })}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${it.isActive === false ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800"}`}
                    >
                      {it.isActive === false ? "Hidden" : "Active"}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => remove(it.id)} aria-label={`Delete ${it.title}`} className="rounded p-1.5 text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length > 60 && (
            <p className="p-3 text-center text-[11px] text-[#7a5b4e]">Showing first 60 of {items.length} products. Use search to filter.</p>
          )}
        </div>
      </div>
    </main>
  );
}

export default function AdminProductsView() {
  return (
    <AdminAuthGate>
      <ProductsInner />
    </AdminAuthGate>
  );
}
