"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Package,
  FileText,
  Mail,
  Tag,
  Star,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  RefreshCw,
} from "lucide-react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminNav from "@/components/admin/AdminNav";
import { formatINR } from "@/lib/pricing";

interface OverviewData {
  kpis: {
    totalOrders: number;
    pendingOrders: number;
    orderValue: number;
    paidRevenue: number;
    activeProducts: number;
    totalProducts: number;
    lowStockCount: number;
    invoicesSent: number;
    activeCoupons: number;
    pendingReviews: number;
    newLeads: number;
    totalContacts: number;
    totalEnquiries: number;
  };
  readiness: {
    persistence: string;
    databaseUrlSet: boolean;
    smtpConfigured: boolean;
    razorpayConfigured: boolean;
    redisConfigured: boolean;
    cloudinaryConfigured: boolean;
  };
  recentOrders: Array<{
    orderNumber: string;
    customerName: string;
    grandTotal: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
  recentInvoices: Array<{
    docNumber: string;
    docType: string;
    customerName: string;
    grandTotal: number;
    source: string;
    createdAt: string;
  }>;
}

function OverviewInner() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-8 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <AdminNav active="overview" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-3xl font-semibold text-[#590f1e]">Store Overview</h2>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded border border-[#decbb0] bg-white px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fffaf0]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {!data ? (
          <p className="text-sm text-[#7a5b4e]">Loading store metrics...</p>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Orders", value: data.kpis.totalOrders, sub: `${data.kpis.pendingOrders} pending confirmation`, icon: ShoppingBag, href: "/admin/orders" },
                { label: "Gross Order Value", value: formatINR(data.kpis.orderValue), sub: `Paid: ${formatINR(data.kpis.paidRevenue)}`, icon: IndianRupee, href: "/admin/orders" },
                { label: "Active Products", value: `${data.kpis.activeProducts} / ${data.kpis.totalProducts}`, sub: `${data.kpis.lowStockCount} low stock (≤1)`, icon: Package, href: "/admin/products" },
                { label: "Invoices & Estimates", value: data.kpis.invoicesSent, sub: "Logged in history", icon: FileText, href: "/admin/invoices" },
                { label: "New Leads / Inbox", value: data.kpis.newLeads, sub: `${data.kpis.totalContacts} contacts · ${data.kpis.totalEnquiries} enquiries`, icon: Mail, href: "/admin/inbox" },
                { label: "Active Coupons", value: data.kpis.activeCoupons, sub: "Server-validated offers", icon: Tag, href: "/admin/coupons" },
                { label: "Pending Reviews", value: data.kpis.pendingReviews, sub: "Awaiting moderation", icon: Star, href: "/admin/reviews" },
                { label: "Persistence Mode", value: data.readiness.persistence.toUpperCase(), sub: data.readiness.databaseUrlSet ? "PostgreSQL active" : "Local JSON fallback", icon: CheckCircle2, href: "/admin" },
              ].map(({ label, value, sub, icon: Icon, href }) => (
                <Link key={label} href={href} className="rounded-2xl border border-[#e5d4ba] bg-white p-5 transition hover:border-[#C18A32] hover:shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[.12em] text-[#986530]">{label}</span>
                    <Icon className="h-4 w-4 text-[#590f1e]" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-bold text-[#590f1e]">{value}</p>
                  <p className="mt-1 text-xs text-[#7a5b4e]">{sub}</p>
                </Link>
              ))}
            </div>

            <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
              <h3 className="font-serif text-xl font-semibold text-[#590f1e]">Production Readiness Checklist</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  ["PostgreSQL DB", data.readiness.databaseUrlSet, "Set DATABASE_URL"],
                  ["SMTP Email", data.readiness.smtpConfigured, "Set SMTP_* env vars"],
                  ["Razorpay Keys", data.readiness.razorpayConfigured, "Optional Phase 2 keys"],
                  ["Upstash Redis", data.readiness.redisConfigured, "Distributed rate limits"],
                  ["Cloudinary", data.readiness.cloudinaryConfigured, "Media uploads"],
                ].map(([label, ok, hint]) => (
                  <div key={String(label)} className={`rounded-xl border p-3 text-xs ${ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                    <div className="flex items-center gap-1.5 font-bold">
                      {ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                      {label}
                    </div>
                    <p className="mt-1 opacity-80">{ok ? "Configured" : String(hint)}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-semibold text-[#590f1e]">Recent Orders</h3>
                  <Link href="/admin/orders" className="text-xs font-semibold text-[#986530] hover:underline">View all</Link>
                </div>
                {data.recentOrders.length === 0 ? (
                  <p className="mt-4 text-sm text-[#7a5b4e]">No orders placed yet. Place one from `/checkout` to see live tracking here.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#f2e8d7] text-sm">
                    {data.recentOrders.map((o) => (
                      <li key={o.orderNumber} className="flex items-center justify-between gap-3 py-2.5">
                        <div>
                          <p className="font-mono text-xs font-bold text-[#590f1e]">{o.orderNumber}</p>
                          <p className="text-xs text-[#6e5245]">{o.customerName} · {o.status.toUpperCase()} · {o.paymentStatus.toUpperCase()}</p>
                        </div>
                        <span className="font-semibold text-[#590f1e]">{formatINR(o.grandTotal)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-semibold text-[#590f1e]">Recent Invoices &amp; Estimates</h3>
                  <Link href="/admin/invoices" className="text-xs font-semibold text-[#986530] hover:underline">Open builder</Link>
                </div>
                {data.recentInvoices.length === 0 ? (
                  <p className="mt-4 text-sm text-[#7a5b4e]">Sent invoices and customer estimates will automatically appear here.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#f2e8d7] text-sm">
                    {data.recentInvoices.map((inv) => (
                      <li key={inv.docNumber} className="flex items-center justify-between gap-3 py-2.5">
                        <div>
                          <p className="font-mono text-xs font-bold text-[#590f1e]">{inv.docNumber}</p>
                          <p className="text-xs text-[#6e5245]">{inv.customerName} · {inv.docType.toUpperCase()} · {inv.source}</p>
                        </div>
                        <span className="font-semibold text-[#590f1e]">{formatINR(inv.grandTotal)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function AdminOverviewView() {
  return (
    <AdminAuthGate>
      <OverviewInner />
    </AdminAuthGate>
  );
}
