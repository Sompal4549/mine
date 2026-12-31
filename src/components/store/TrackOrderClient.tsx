"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  PackageCheck,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatINR } from "@/lib/pricing";

const STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "crafting", label: "Crafting / QA" },
  { key: "hallmarking", label: "Hallmarking" },
  { key: "shipped", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
];

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  pincode: string;
  customerState: string;
  supplyType: "intra" | "inter";
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  courierName: string | null;
  trackingNumber: string | null;
  items: Array<{
    productId: string;
    title: string;
    sku: string;
    purity: string;
    size?: string;
    qty: number;
    netWeight: number;
    lineSubtotal: number;
  }>;
  couponCode: string | null;
  discount: number;
  taxableSubtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  grandTotal: number;
  timeline: Array<{ status: string; note: string; at: string }>;
  createdAt: string;
}

export default function TrackOrderClient() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const url = `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}&contact=${encodeURIComponent(contact.trim())}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found.");
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not look up order.");
    } finally {
      setLoading(false);
    }
  };

  const activeStepIdx = order
    ? Math.max(0, STEPS.findIndex((s) => s.key === order.status))
    : 0;

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-12 text-[#241B19]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">Shri Swami Jewellers</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#590f1e]">Track Your Order</h1>
          <p className="mt-2 text-sm text-[#6e5245]">
            Enter your Order Number along with the registered email or phone number (last 4 digits work too).
          </p>
        </div>

        <form onSubmit={handleLookup} className="mt-8 grid gap-3 rounded-2xl border border-[#e5d4ba] bg-white p-5 shadow-sm sm:grid-cols-[1.2fr_1fr_auto]">
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="SSJ/ORD/26-1228-XXXX"
            className="h-11 rounded-md border border-[#decbb0] bg-[#fdfbf8] px-3.5 text-sm uppercase focus:border-[#590f1e] focus:outline-none"
          />
          <input
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or phone / last 4 digits"
            className="h-11 rounded-md border border-[#decbb0] bg-[#fdfbf8] px-3.5 text-sm focus:border-[#590f1e] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#650D1B] px-5 text-sm font-semibold text-white hover:bg-[#4b0914] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Track
          </button>
        </form>

        {error && (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        {order && (
          <div className="mt-8 space-y-6">
            <section className="rounded-2xl border border-[#dfc8a0] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f2e8d7] pb-4">
                <div>
                  <p className="font-mono text-xs text-[#986530]">{order.orderNumber}</p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#590f1e]">
                    {order.status === "cancelled" ? "Order Cancelled" : `Status: ${order.status.toUpperCase()}`}
                  </h2>
                  <p className="text-xs text-[#6e5245]">
                    For {order.customerName} · {order.city} ({order.pincode}) · Placed {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
                    <ShieldCheck className="h-3.5 w-3.5" /> Payment: {order.paymentStatus}
                  </span>
                  <p className="mt-1 font-serif text-xl font-bold text-[#590f1e]">{formatINR(order.grandTotal)}</p>
                </div>
              </div>

              {order.status !== "cancelled" && (
                <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {STEPS.map((step, idx) => {
                    const done = idx <= activeStepIdx;
                    return (
                      <div key={step.key} className="text-center">
                        <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 ${done ? "border-[#650D1B] bg-[#650D1B] text-[#f5d69e]" : "border-[#e5d4ba] bg-[#fbf6ee] text-[#b29973]"}`}>
                          {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                        </div>
                        <p className={`mt-1.5 text-[11px] font-semibold ${done ? "text-[#590f1e]" : "text-[#9a866f]"}`}>
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {order.trackingNumber && (
                <div className="mt-5 flex items-center gap-2 rounded-lg bg-[#fffaf0] px-4 py-3 text-xs text-[#590f1e] ring-1 ring-[#eadcc6]">
                  <Truck className="h-4 w-4 text-[#986530]" />
                  <span>
                    Courier: <strong>{order.courierName || "Insured Courier"}</strong> · Tracking ID: <strong className="font-mono">{order.trackingNumber}</strong>
                  </span>
                </div>
              )}
            </section>

            <section className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#590f1e]">
                  <PackageCheck className="h-5 w-5 text-[#986530]" /> Items Ordered
                </h3>
                <ul className="mt-3 divide-y divide-[#f2e8d7] text-sm">
                  {order.items.map((it) => (
                    <li key={`${it.productId}-${it.size || "std"}`} className="flex justify-between gap-3 py-2.5">
                      <div>
                        <p className="font-semibold text-[#590f1e]">{it.title}</p>
                        <p className="text-xs text-[#7a5b4e]">
                          {it.sku} · {it.purity} · Qty {it.qty}{it.size ? ` · Size ${it.size}` : ""}
                        </p>
                      </div>
                      <span className="font-semibold">{formatINR(it.lineSubtotal * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-1 border-t border-[#efe1c8] pt-3 text-xs">
                  {order.couponCode && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Coupon ({order.couponCode})</dt>
                      <dd>−{formatINR(order.discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt>Taxable Subtotal</dt>
                    <dd>{formatINR(order.taxableSubtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>{order.supplyType === "intra" ? "CGST + SGST (3%)" : "IGST (3%)"}</dt>
                    <dd>{formatINR(order.supplyType === "intra" ? order.cgst + order.sgst : order.igst)}</dd>
                  </div>
                  <div className="flex justify-between pt-1 text-sm font-bold text-[#590f1e]">
                    <dt>Grand Total</dt>
                    <dd>{formatINR(order.grandTotal)}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
                <h3 className="font-serif text-xl font-semibold text-[#590f1e]">Order Timeline</h3>
                <ol className="mt-3 space-y-3 border-l-2 border-[#e5d4ba] pl-4">
                  {order.timeline.map((ev, i) => (
                    <li key={`${ev.at}-${i}`} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#986530]" />
                      <p className="text-xs font-bold uppercase text-[#590f1e]">{ev.status}</p>
                      <p className="text-xs text-[#58443b]">{ev.note}</p>
                      <p className="text-[10px] text-[#8a6c5d]">{new Date(ev.at).toLocaleString("en-IN")}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
