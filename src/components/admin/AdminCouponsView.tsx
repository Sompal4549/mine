"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminNav from "@/components/admin/AdminNav";

interface CouponRow {
  code: string;
  title: string;
  type: "flat" | "percent_making" | "percent_subtotal";
  value: number;
  minSubtotal: number;
  maxDiscount: number;
  active: boolean;
  usedCount: number;
}

function CouponsInner() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<CouponRow["type"]>("flat");
  const [value, setValue] = useState("1000");
  const [minSubtotal, setMinSubtotal] = useState("25000");
  const [maxDiscount, setMaxDiscount] = useState("1000");

  const load = () => {
    fetch("/api/admin/coupons")
      .then((r) => r.json())
      .then((d) => setCoupons(Array.isArray(d.coupons) ? d.coupons : []));
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        title,
        type,
        value: Number(value),
        minSubtotal: Number(minSubtotal),
        maxDiscount: Number(maxDiscount),
      }),
    });
    if (res.ok) {
      setCode("");
      setTitle("");
      load();
    }
  };

  const toggle = async (c: CouponRow) => {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: c.code, active: !c.active }),
    });
    load();
  };

  const remove = async (codeToDel: string) => {
    await fetch(`/api/admin/coupons?code=${encodeURIComponent(codeToDel)}`, { method: "DELETE" });
    load();
  };

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-8 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <AdminNav active="coupons" />
        <h2 className="mb-4 font-serif text-3xl font-semibold text-[#590f1e]">Promo Codes &amp; Coupons</h2>

        <form onSubmit={create} className="mb-6 grid gap-3 rounded-2xl border border-[#e5d4ba] bg-white p-5 sm:grid-cols-6">
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="DIWALI2026" className="h-9 rounded border border-[#decbb0] px-3 text-xs uppercase" />
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Description" className="h-9 rounded border border-[#decbb0] px-3 text-xs sm:col-span-2" />
          <select value={type} onChange={(e) => setType(e.target.value as CouponRow["type"])} className="h-9 rounded border border-[#decbb0] px-2 text-xs">
            <option value="flat">Flat ₹ Off</option>
            <option value="percent_making">% Off Making</option>
            <option value="percent_subtotal">% Off Subtotal</option>
          </select>
          <input required type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Value" className="h-9 rounded border border-[#decbb0] px-3 text-xs" />
          <button type="submit" className="inline-flex h-9 items-center justify-center gap-1 rounded bg-[#650D1B] text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Create
          </button>
          <input type="number" min={0} value={minSubtotal} onChange={(e) => setMinSubtotal(e.target.value)} placeholder="Min Order ₹" className="h-9 rounded border border-[#decbb0] px-3 text-xs sm:col-span-2" />
          <input type="number" min={1} value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} placeholder="Max Discount ₹" className="h-9 rounded border border-[#decbb0] px-3 text-xs sm:col-span-2" />
        </form>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <article key={c.code} className="rounded-2xl border border-[#e5d4ba] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-base font-bold text-[#590f1e]">{c.code}</p>
                  <p className="mt-1 text-xs text-[#6e5245]">{c.title}</p>
                </div>
                <button type="button" onClick={() => remove(c.code)} className="rounded p-1 text-red-700 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-[11px] text-[#7a5b4e]">
                Min ₹{c.minSubtotal.toLocaleString("en-IN")} · Max ₹{c.maxDiscount.toLocaleString("en-IN")} · Used {c.usedCount}x
              </p>
              <button
                type="button"
                onClick={() => toggle(c)}
                className={`mt-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase ${c.active ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}
              >
                {c.active ? "Active (Click to Pause)" : "Paused (Click to Enable)"}
              </button>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function AdminCouponsView() {
  return (
    <AdminAuthGate>
      <CouponsInner />
    </AdminAuthGate>
  );
}
