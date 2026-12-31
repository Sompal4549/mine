"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, CheckCircle2 } from "lucide-react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminNav from "@/components/admin/AdminNav";
import { formatINR } from "@/lib/pricing";

interface OrderRow {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  pincode: string;
  customerState: string;
  grandTotal: number;
  couponCode?: string;
  discount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  courierName?: string;
  trackingNumber?: string;
  items: Array<{ title: string; qty: number; sku: string; size?: string }>;
  createdAt: string;
}

const ORDER_STATUSES = ["pending", "confirmed", "crafting", "hallmarking", "shipped", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["unpaid", "pending", "paid", "failed", "refunded"];

function OrdersInner() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    if (q.trim()) params.set("q", q.trim());
    fetch(`/api/admin/orders?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setOrders(Array.isArray(d.orders) ? d.orders : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const patchOrder = async (orderNumber: string, patch: Record<string, string>) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, ...patch }),
    });
    if (res.ok) {
      setToast(`Updated ${orderNumber}`);
      load();
      setTimeout(() => setToast(""), 2500);
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-8 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <AdminNav active="orders" />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-3xl font-semibold text-[#590f1e]">Orders Management</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search order #, name, phone..."
              className="h-9 rounded border border-[#decbb0] bg-white px-3 text-xs focus:border-[#590f1e] focus:outline-none"
            />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-9 rounded border border-[#decbb0] bg-white px-2 text-xs">
              <option value="all">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>
            <button type="button" onClick={load} className="inline-flex h-9 items-center gap-1 rounded bg-[#590f1e] px-3 text-xs font-semibold text-white">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Filter
            </button>
          </div>
        </div>

        {toast && (
          <p className="mb-4 flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </p>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-[#e5d4ba] bg-white p-10 text-center text-sm text-[#7a5b4e]">
            No matching orders found.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <OrderCard key={o.orderNumber} order={o} onUpdate={patchOrder} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function OrderCard({ order, onUpdate }: { order: OrderRow; onUpdate: (num: string, p: Record<string, string>) => Promise<void> }) {
  const [status, setStatus] = useState(order.status);
  const [payStatus, setPayStatus] = useState(order.paymentStatus);
  const [courier, setCourier] = useState(order.courierName || "");
  const [tracking, setTracking] = useState(order.trackingNumber || "");

  return (
    <article className="rounded-2xl border border-[#e5d4ba] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f2e8d7] pb-3">
        <div>
          <p className="font-mono text-sm font-bold text-[#590f1e]">{order.orderNumber}</p>
          <p className="text-xs text-[#6e5245]">
            <strong>{order.customerName}</strong> · {order.customerPhone} · {order.customerEmail}
          </p>
          <p className="text-xs text-[#7a5b4e]">{order.city} ({order.pincode}), {order.customerState}</p>
        </div>
        <div className="text-right">
          <p className="font-serif text-xl font-bold text-[#590f1e]">{formatINR(order.grandTotal)}</p>
          <p className="text-[11px] uppercase text-[#7a5b4e]">
            {order.paymentMethod.replace("_", " ")} {order.couponCode ? `· ${order.couponCode}` : ""}
          </p>
        </div>
      </div>

      <ul className="my-3 text-xs text-[#58443b]">
        {order.items.map((it, idx) => (
          <li key={`${it.sku}-${idx}`}>
            • {it.title} ({it.sku}{it.size ? `, Size ${it.size}` : ""}) × {it.qty}
          </li>
        ))}
      </ul>

      <div className="grid gap-2 sm:grid-cols-5">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 rounded border border-[#decbb0] bg-[#fdfbf8] px-2 text-xs">
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>Order: {s}</option>)}
        </select>
        <select value={payStatus} onChange={(e) => setPayStatus(e.target.value)} className="h-9 rounded border border-[#decbb0] bg-[#fdfbf8] px-2 text-xs">
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>Pay: {s}</option>)}
        </select>
        <input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Courier name" className="h-9 rounded border border-[#decbb0] bg-[#fdfbf8] px-2 text-xs" />
        <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Tracking number" className="h-9 rounded border border-[#decbb0] bg-[#fdfbf8] px-2 text-xs" />
        <button
          type="button"
          onClick={() => onUpdate(order.orderNumber, { status, paymentStatus: payStatus, courierName: courier, trackingNumber: tracking })}
          className="h-9 rounded bg-[#650D1B] text-xs font-semibold text-white hover:bg-[#4b0914]"
        >
          Save Update
        </button>
      </div>
    </article>
  );
}

export default function AdminOrdersView() {
  return (
    <AdminAuthGate>
      <OrdersInner />
    </AdminAuthGate>
  );
}
