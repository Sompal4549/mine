"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Printer,
  Mail,
  Plus,
  Trash2,
  RefreshCw,
  Lock,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import galleryData from "@/data/gallery.json";
import {
  FALLBACK_RATES,
  parseMetalRatesResponse,
  getProductPricingSpec,
  getRateForPurity,
  formatINR,
  numberToIndianWords,
  type LiveMetalRates,
  type MetalPurity,
} from "@/lib/pricing";
import {
  STORE_BRANCHES,
  INDIAN_STATES,
  calcInvoiceTotals,
  isPlaceholderCompliance,
  type DocumentType,
  type InvoiceLineItem,
  type InvoicePayload,
  type SupplyType,
} from "@/lib/invoice-types";

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function addDaysISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function makeDocNumber(type: DocumentType) {
  const prefix = type === "invoice" ? "SSJ/INV" : "SSJ/EST";
  const yr = new Date().getFullYear().toString().slice(-2);
  const rand = String(Math.floor(1000 + Math.random() * 8999));
  return `${prefix}/${yr}-${rand}`;
}

function newLineItem(rates: LiveMetalRates): InvoiceLineItem {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    description: "22K Gold Jewellery Ornament",
    sku: "",
    hsnCode: "7113",
    purity: "22K",
    huid: "",
    grossWeight: 10,
    lessStoneWeight: 0,
    netWeight: 10,
    ratePerGram: rates.gold22k,
    makingChargeType: "percent",
    makingChargeValue: 14,
    stoneValue: 0,
    qty: 1,
  };
}

export default function AdminInvoicesView() {
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState("");
  const [authError, setAuthError] = useState("");

  const [rates, setRates] = useState<LiveMetalRates>(FALLBACK_RATES);
  const [rateLoading, setRateLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [ccAdmin, setCcAdmin] = useState(true);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const defaultBranch = STORE_BRANCHES[0];
  const [payload, setPayload] = useState<InvoicePayload>(() => ({
    docType: "invoice",
    docNumber: makeDocNumber("invoice"),
    issueDate: todayISO(),
    validUntil: addDaysISO(7),
    supplyType: "intra",
    branchId: defaultBranch.id,
    sellerName: "Shri Swami Jewellers",
    sellerAddress: defaultBranch.address,
    sellerState: `${defaultBranch.state} (${defaultBranch.stateCode})`,
    sellerGstin: defaultBranch.gstin,
    sellerBisLicense: defaultBranch.bisLicense,
    sellerPhone: defaultBranch.phone,
    sellerEmail: defaultBranch.email,
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    customerAddress: "",
    customerState: "Delhi (07)",
    customerPan: "",
    customerGstin: "",
    items: [newLineItem(FALLBACK_RATES)],
    discount: 0,
    oldGoldWeight: 0,
    oldGoldPurity: "22K Old Gold",
    oldGoldDeduction: 0,
    paymentMode: "UPI / Bank Transfer",
    paymentRef: "",
    advancePaid: 0,
    notes: "Thank you for choosing Shri Swami Jewellers. Crafted with honesty and personal care since 1966.",
    terms: "1. Goods once sold can be exchanged as per store buyback & exchange policy. 2. All gold ornaments are BIS Hallmarked with HUID assurance. 3. Subject to Delhi / Saran jurisdiction.",
  }));

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setChecked(true);
    }
  }, []);

  const fetchRates = useCallback(async (applyToItems = false) => {
    setRateLoading(true);
    try {
      const res = await fetch("/api/metal-rates", { cache: "no-store" });
      if (!res.ok) return;
      const parsed = parseMetalRatesResponse(await res.json());
      setRates(parsed);
      if (applyToItems) {
        setPayload((prev) => ({
          ...prev,
          items: prev.items.map((item) => ({
            ...item,
            ratePerGram: getRateForPurity(item.purity, parsed),
          })),
        }));
        setToast({ type: "ok", text: "Live IBJA metal rates applied to all items!" });
      }
    } catch {
      // keep fallback
    } finally {
      setRateLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
    fetchRates(false);
  }, [checkSession, fetchRates]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      setAuthError("Invalid admin token.");
      return;
    }
    setToken("");
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const setBranch = (branchId: string) => {
    const b = STORE_BRANCHES.find((x) => x.id === branchId) ?? STORE_BRANCHES[0];
    setPayload((prev) => ({
      ...prev,
      branchId: b.id,
      sellerAddress: b.address,
      sellerState: `${b.state} (${b.stateCode})`,
      sellerGstin: b.gstin,
      sellerBisLicense: b.bisLicense,
      sellerPhone: b.phone,
      sellerEmail: b.email,
    }));
  };

  const switchDocType = (docType: DocumentType) => {
    setPayload((prev) => ({
      ...prev,
      docType,
      docNumber: makeDocNumber(docType),
    }));
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setPayload((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch };
        if ("grossWeight" in patch || "lessStoneWeight" in patch) {
          next.netWeight = Math.max(0, Math.round(((next.grossWeight || 0) - (next.lessStoneWeight || 0)) * 1000) / 1000);
        }
        if ("purity" in patch) {
          next.ratePerGram = getRateForPurity(next.purity, rates);
          next.hsnCode = next.purity.includes("Silver") ? "7114" : "7113";
        }
        return next;
      }),
    }));
  };

  const applyCatalogProduct = (rowId: string, productId: string) => {
    const prod = galleryData.items.find((i) => i.id === productId);
    if (!prod) return;
    const spec = getProductPricingSpec(prod);
    updateItem(rowId, {
      description: prod.title,
      sku: spec.sku,
      hsnCode: spec.hsnCode,
      purity: spec.purity,
      grossWeight: spec.grossWeightGrams,
      lessStoneWeight: spec.lessStoneGrams,
      netWeight: spec.netWeightGrams,
      ratePerGram: getRateForPurity(spec.purity, rates),
      makingChargeType: spec.makingChargeType,
      makingChargeValue: spec.makingChargeValue,
      stoneValue: spec.stoneValue,
    });
  };

  const handleSendEmail = async () => {
    setToast(null);
    if (!payload.customerName.trim() || !payload.customerEmail.trim()) {
      setToast({ type: "err", text: "Customer name and email are required before sending." });
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/admin/invoices/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload, ccAdmin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send email.");
      setToast({
        type: "ok",
        text: `${payload.docType === "invoice" ? "Tax Invoice" : "Price Estimate"} emailed successfully to ${payload.customerEmail}!`,
      });
    } catch (err) {
      setToast({ type: "err", text: err instanceof Error ? err.message : "Email failed." });
    } finally {
      setSending(false);
    }
  };

  const totals = calcInvoiceTotals(payload);
  const needsPan = totals.grandTotal >= 200000 && !payload.customerPan.trim();

  if (!checked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#fbf6ee]">
        <Loader2 className="h-7 w-7 animate-spin text-[#590f1e]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#fbf6ee] px-4 py-12">
        <form onSubmit={handleLogin} className="w-full max-w-md rounded-2xl border border-[#decbb0] bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <Lock className="mx-auto mb-3 h-9 w-9 text-[#590f1e]" />
            <h1 className="font-serif text-2xl font-semibold text-[#590f1e]">Admin Invoice Studio</h1>
            <p className="mt-1 text-sm text-[#765548]">Sign in with your Admin API token to generate &amp; email invoices and estimates.</p>
          </div>
          <label className="block text-xs font-semibold uppercase tracking-[.12em] text-[#7a5b4e]">
            Admin Token
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              className="mt-2 h-11 w-full rounded-md border border-[#d8c19c] px-3 text-sm focus:border-[#590f1e] focus:outline-none"
            />
          </label>
          {authError && <p className="mt-2 text-xs font-medium text-red-700">{authError}</p>}
          <button type="submit" className="mt-5 h-11 w-full rounded-md bg-[#590f1e] text-sm font-semibold text-white hover:bg-[#410a15]">
            Sign In
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5efe4] text-[#241B19]">
      {/* Print-only styling so window.print() exports ONLY the luxury A4 invoice with exact colors */}
      <style jsx global>{`
        @page {
          size: A4;
          margin: 8mm;
        }
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #ssj-printable-doc,
          #ssj-printable-doc * {
            visibility: visible !important;
          }
          #ssj-printable-doc {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            box-shadow: none !important;
            border: 2px solid #C6A15B !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>

      {/* Admin Top Bar (Hidden on print) */}
      <header className="print:hidden border-b border-[#e2cfa9] bg-white px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-[#590f1e]" />
            <div>
              <h1 className="font-serif text-xl font-bold text-[#590f1e]">Invoice &amp; Estimate Generator</h1>
              <p className="text-[11px] text-[#7a5b4e]">Shri Swami Jewellers · GST Billing &amp; Quotation Studio</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin" className="rounded border border-[#e0cbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]">Dashboard</Link>
            <Link href="/admin/orders" className="rounded border border-[#e0cbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]">Orders</Link>
            <Link href="/admin/products" className="rounded border border-[#e0cbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]">Products</Link>
            <Link href="/admin/inbox" className="rounded border border-[#e0cbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]">Inbox</Link>
            <Link href="/admin/cms" className="rounded border border-[#e0cbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]">CMS</Link>
            <Link href="/admin/partners" className="rounded border border-[#e0cbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]">Partners</Link>
            <button
              type="button"
              onClick={() => fetchRates(true)}
              disabled={rateLoading}
              className="inline-flex items-center gap-1.5 rounded border border-[#c6a15b] bg-[#fffaf0] px-3 py-1.5 text-xs font-semibold text-[#6e461f] hover:bg-[#f7ebd4]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${rateLoading ? "animate-spin" : ""}`} /> Apply Live Rates
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded bg-[#2a0610] px-3.5 py-1.5 text-xs font-semibold text-[#f7dca8] hover:bg-[#430a18]"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={handleSendEmail}
              disabled={sending}
              className="inline-flex items-center gap-1.5 rounded bg-[#650D1B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a0914] disabled:opacity-60"
            >
              {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
              Email to Customer
            </button>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium text-[#7a5b4e] hover:text-red-700">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="print:hidden mx-auto mt-4 max-w-[1500px] px-4 sm:px-8">
          <div className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${toast.type === "ok" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-red-300 bg-red-50 text-red-900"}`}>
            {toast.type === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Split Workspace: Left Form Editor | Right Live Luxury A4 Preview */}
      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-8 xl:grid-cols-[0.95fr_1.05fr]">
        {/* EDITOR FORM */}
        <section className="print:hidden space-y-5">
          {/* Document Mode Toggle */}
          <div className="rounded-xl border border-[#e2cfa9] bg-white p-4 shadow-sm">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => switchDocType("invoice")}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${payload.docType === "invoice" ? "bg-[#590f1e] text-white" : "bg-[#fbf6ee] text-[#590f1e] hover:bg-[#f2e5d0]"}`}
              >
                GST Tax Invoice
              </button>
              <button
                type="button"
                onClick={() => switchDocType("estimate")}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${payload.docType === "estimate" ? "bg-[#C18A32] text-white" : "bg-[#fbf6ee] text-[#590f1e] hover:bg-[#f2e5d0]"}`}
              >
                Price Estimate / Quotation
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#6e5245]">
                Document Number
                <input value={payload.docNumber} onChange={(e) => setPayload({ ...payload, docNumber: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Branch / Showroom
                <select value={payload.branchId} onChange={(e) => setBranch(e.target.value)} className="mt-1 h-9 w-full rounded border border-[#decbb0] bg-white px-2.5 text-sm">
                  {STORE_BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Issue Date
                <input type="date" value={payload.issueDate} onChange={(e) => setPayload({ ...payload, issueDate: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              {payload.docType === "estimate" ? (
                <label className="text-xs font-semibold text-[#6e5245]">
                  Valid Until
                  <input type="date" value={payload.validUntil} onChange={(e) => setPayload({ ...payload, validUntil: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
                </label>
              ) : (
                <label className="text-xs font-semibold text-[#6e5245]">
                  GST Supply Type
                  <select value={payload.supplyType} onChange={(e) => setPayload({ ...payload, supplyType: e.target.value as SupplyType })} className="mt-1 h-9 w-full rounded border border-[#decbb0] bg-white px-2.5 text-sm">
                    <option value="intra">Intra-State (CGST 1.5% + SGST 1.5%)</option>
                    <option value="inter">Inter-State (IGST 3%)</option>
                  </select>
                </label>
              )}
              <label className="text-xs font-semibold text-[#6e5245]">
                Seller GSTIN
                <input value={payload.sellerGstin} onChange={(e) => setPayload({ ...payload, sellerGstin: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                BIS Hallmark License No
                <input value={payload.sellerBisLicense} onChange={(e) => setPayload({ ...payload, sellerBisLicense: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
            </div>
          </div>

          {/* Customer Details */}
          <div className="rounded-xl border border-[#e2cfa9] bg-white p-4 shadow-sm space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#590f1e]">Customer Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#6e5245]">
                Customer Name *
                <input value={payload.customerName} onChange={(e) => setPayload({ ...payload, customerName: e.target.value })} placeholder="e.g. Priya Sharma" className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Email Address *
                <input type="email" value={payload.customerEmail} onChange={(e) => setPayload({ ...payload, customerEmail: e.target.value })} placeholder="customer@email.com" className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Phone / WhatsApp
                <input value={payload.customerPhone} onChange={(e) => setPayload({ ...payload, customerPhone: e.target.value })} placeholder="+91 98XXXXXXXX" className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                State / Place of Supply
                <select value={payload.customerState} onChange={(e) => setPayload({ ...payload, customerState: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] bg-white px-2.5 text-sm">
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="sm:col-span-2 text-xs font-semibold text-[#6e5245]">
                Billing / Shipping Address
                <input value={payload.customerAddress} onChange={(e) => setPayload({ ...payload, customerAddress: e.target.value })} placeholder="House No, Street, City, PIN" className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Customer PAN {needsPan && <span className="text-red-700">(Req. ≥ ₹2L)</span>}
                <input value={payload.customerPan} onChange={(e) => setPayload({ ...payload, customerPan: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" className={`mt-1 h-9 w-full rounded border px-2.5 text-sm ${needsPan ? "border-red-400 bg-red-50" : "border-[#decbb0]"}`} />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Customer GSTIN (Optional B2B)
                <input value={payload.customerGstin} onChange={(e) => setPayload({ ...payload, customerGstin: e.target.value.toUpperCase() })} placeholder="Optional" className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#6e5245]">
              <input type="checkbox" checked={ccAdmin} onChange={(e) => setCcAdmin(e.target.checked)} />
              Send a copy (CC) to admin email
            </label>
          </div>

          {/* Line Items */}
          <div className="rounded-xl border border-[#e2cfa9] bg-white p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#590f1e]">Jewellery Line Items</h2>
              <button
                type="button"
                onClick={() => setPayload({ ...payload, items: [...payload.items, newLineItem(rates)] })}
                className="inline-flex items-center gap-1 rounded bg-[#590f1e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#420a16]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>

            {payload.items.map((item, idx) => (
              <div key={item.id} className="space-y-3 rounded-lg border border-[#e8d8be] bg-[#fbf8f2] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[.12em] text-[#986530]">Item #{idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) applyCatalogProduct(item.id, e.target.value);
                      }}
                      className="h-7 max-w-[200px] rounded border border-[#d8c19c] bg-white px-2 text-[11px]"
                    >
                      <option value="">Pick from catalog...</option>
                      {galleryData.items.map((p) => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                    {payload.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setPayload({ ...payload, items: payload.items.filter((x) => x.id !== item.id) })}
                        className="text-[#9a7b6d] hover:text-red-700"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <input value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} placeholder="Item description" className="sm:col-span-2 h-8 rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  <input value={item.sku} onChange={(e) => updateItem(item.id, { sku: e.target.value })} placeholder="SKU" className="h-8 rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  <select value={item.purity} onChange={(e) => updateItem(item.id, { purity: e.target.value as MetalPurity })} className="h-8 rounded border border-[#decbb0] bg-white px-2 text-xs">
                    <option value="24K">24K Gold (999)</option>
                    <option value="22K">22K Gold (916)</option>
                    <option value="18K">18K Gold (750)</option>
                    <option value="14K">14K Gold (585)</option>
                    <option value="92.5 Silver">92.5 Silver</option>
                    <option value="Silver 999">Silver 999</option>
                  </select>
                  <input value={item.hsnCode} onChange={(e) => updateItem(item.id, { hsnCode: e.target.value })} placeholder="HSN (7113)" className="h-8 rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  <input value={item.huid} onChange={(e) => updateItem(item.id, { huid: e.target.value.toUpperCase() })} placeholder="HUID (6-char)" maxLength={8} className="h-8 rounded border border-[#decbb0] bg-white px-2 text-xs" />
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Gross Wt (g)
                    <input type="number" step="0.01" value={item.grossWeight} onChange={(e) => updateItem(item.id, { grossWeight: parseFloat(e.target.value) || 0 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Less Stone (g)
                    <input type="number" step="0.01" value={item.lessStoneWeight} onChange={(e) => updateItem(item.id, { lessStoneWeight: parseFloat(e.target.value) || 0 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Net Wt (g)
                    <input type="number" step="0.01" value={item.netWeight} onChange={(e) => updateItem(item.id, { netWeight: parseFloat(e.target.value) || 0 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs font-bold text-[#590f1e]" />
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Rate (₹/g)
                    <input type="number" step="1" value={item.ratePerGram} onChange={(e) => updateItem(item.id, { ratePerGram: parseFloat(e.target.value) || 0 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Making Type
                    <select value={item.makingChargeType} onChange={(e) => updateItem(item.id, { makingChargeType: e.target.value as InvoiceLineItem["makingChargeType"] })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs">
                      <option value="percent">% of Metal</option>
                      <option value="per_gram">₹ / gram</option>
                      <option value="flat">Flat ₹</option>
                    </select>
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Making Value
                    <input type="number" step="0.5" value={item.makingChargeValue} onChange={(e) => updateItem(item.id, { makingChargeValue: parseFloat(e.target.value) || 0 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Stone / Meena ₹
                    <input type="number" step="1" value={item.stoneValue} onChange={(e) => updateItem(item.id, { stoneValue: parseFloat(e.target.value) || 0 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  </label>
                  <label className="text-[10px] font-semibold text-[#7a5b4e]">
                    Qty
                    <input type="number" min="1" value={item.qty} onChange={(e) => updateItem(item.id, { qty: parseInt(e.target.value, 10) || 1 })} className="mt-0.5 h-8 w-full rounded border border-[#decbb0] bg-white px-2 text-xs" />
                  </label>
                </div>
              </div>
            ))}
          </div>

          {/* Exchange, Discount & Payment */}
          <div className="rounded-xl border border-[#e2cfa9] bg-white p-4 shadow-sm space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#590f1e]">Discount, Old Gold Exchange &amp; Payment</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-[#6e5245]">
                Discount (₹)
                <input type="number" value={payload.discount} onChange={(e) => setPayload({ ...payload, discount: parseFloat(e.target.value) || 0 })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Old Gold Wt (g)
                <input type="number" step="0.01" value={payload.oldGoldWeight} onChange={(e) => setPayload({ ...payload, oldGoldWeight: parseFloat(e.target.value) || 0 })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Exchange Value (₹)
                <input type="number" value={payload.oldGoldDeduction} onChange={(e) => setPayload({ ...payload, oldGoldDeduction: parseFloat(e.target.value) || 0 })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Payment Mode
                <select value={payload.paymentMode} onChange={(e) => setPayload({ ...payload, paymentMode: e.target.value })} className="mt-1 h-9 w-full rounded border border-[#decbb0] bg-white px-2.5 text-sm">
                  <option>UPI / Bank Transfer</option>
                  <option>Credit / Debit Card</option>
                  <option>Cash</option>
                  <option>NEFT / RTGS</option>
                  <option>Old Gold Exchange + Cash</option>
                  <option>Pending / Quotation</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Txn / Ref No
                <input value={payload.paymentRef} onChange={(e) => setPayload({ ...payload, paymentRef: e.target.value })} placeholder="UTR / Receipt No" className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[#6e5245]">
                Advance Paid (₹)
                <input type="number" value={payload.advancePaid} onChange={(e) => setPayload({ ...payload, advancePaid: parseFloat(e.target.value) || 0 })} className="mt-1 h-9 w-full rounded border border-[#decbb0] px-2.5 text-sm" />
              </label>
            </div>
            <label className="block text-xs font-semibold text-[#6e5245]">
              Customer Note
              <textarea rows={2} value={payload.notes} onChange={(e) => setPayload({ ...payload, notes: e.target.value })} className="mt-1 w-full rounded border border-[#decbb0] p-2 text-xs" />
            </label>
          </div>
        </section>

        {/* LUXURY A4 LIVE PREVIEW */}
        <section className="xl:sticky xl:top-6 xl:self-start">
          {isPlaceholderCompliance(payload.sellerGstin, payload.sellerBisLicense) && (
            <div className="mb-3 flex items-start gap-2 rounded-lg border border-amber-400 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 print:hidden">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Placeholder GSTIN / BIS License detected.</strong> Update{" "}
                <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_STORE_GSTIN_*</code> &amp;{" "}
                <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_STORE_BIS_*</code> in{" "}
                <code className="rounded bg-amber-100 px-1">.env</code> (or edit above) before issuing live tax invoices, and verify sequential GST numbering.
              </span>
            </div>
          )}
          <div
            id="ssj-printable-doc"
            className="overflow-hidden rounded-xl border-2 border-[#C6A15B] bg-white shadow-xl"
          >
            {/* Ornamental Royal Maroon Header with Website Logo */}
            <div className="relative bg-[#590f1e] px-6 py-5 text-[#fff7e6] border-b-4 border-[#C6A15B]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* Website Brand Logo (PNG for Gmail/Outlook/Print parity) */}
                  <img
                    src="/brand-mark-logo.png"
                    alt="Shri Swami Jewellers Emblem"
                    className="h-12 w-12 shrink-0 border border-[#C6A15B] bg-[#3f0915] p-0.5"
                  />
                  <div>
                    <img src="/shri-swami-gold-logo.png" alt="Shri Swami Jewellers" className="h-8 w-auto" />
                    <p className="mt-1 text-[10px] font-medium uppercase tracking-[.22em] text-[#f3d297]">
                      Legacy of Trust &amp; Craftsmanship · Est. 1966
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded bg-[#C6A15B] px-3 py-1 text-[11px] font-bold uppercase tracking-[.16em] text-[#3a0813]">
                    {payload.docType === "estimate" ? "Price Estimate / Quotation" : "Tax Invoice"}
                  </span>
                  <p className="mt-2 text-xs font-semibold text-white">No: {payload.docNumber}</p>
                  <p className="text-[11px] text-[#f3d297]">
                    Date: {payload.issueDate}
                    {payload.docType === "estimate" && payload.validUntil ? ` · Valid till: ${payload.validUntil}` : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {/* Seller / Customer Grid */}
              <div className="grid gap-4 rounded-lg border border-[#e6d5bb] bg-[#fbf6ee] p-4 sm:grid-cols-2">
                <div className="space-y-0.5 sm:border-r sm:border-[#e6d5bb] sm:pr-4">
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#986530]">Sold By</p>
                  <p className="font-serif text-base font-bold text-[#590f1e]">{payload.sellerName}</p>
                  <p className="text-[#58443b]">{payload.sellerAddress}</p>
                  <p>GSTIN: <strong className="text-[#241B19]">{payload.sellerGstin}</strong></p>
                  <p>BIS Licence: {payload.sellerBisLicense}</p>
                  <p>Ph: {payload.sellerPhone}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#986530]">Bill To / Customer</p>
                  <p className="font-serif text-base font-bold text-[#590f1e]">{payload.customerName || "Valued Customer"}</p>
                  {payload.customerAddress && <p className="text-[#58443b]">{payload.customerAddress}</p>}
                  <p>Place of Supply: {payload.customerState}</p>
                  <p>
                    {payload.customerPhone || "—"} {payload.customerEmail ? `· ${payload.customerEmail}` : ""}
                  </p>
                  {payload.customerPan && <p>PAN: <strong>{payload.customerPan}</strong></p>}
                  {payload.customerGstin && <p>GSTIN: <strong>{payload.customerGstin}</strong></p>}
                </div>
              </div>

              {/* Itemized Indian Jewellery Table */}
              <div className="overflow-x-auto rounded-lg border border-[#e6d5bb]">
                <table className="w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-[#590f1e] text-[#f7dca8] uppercase tracking-[.06em]">
                      <th className="px-2 py-2.5 text-left">#</th>
                      <th className="px-2 py-2.5 text-left">Description / HSN / HUID</th>
                      <th className="px-2 py-2.5 text-center">Purity</th>
                      <th className="px-2 py-2.5 text-right">Gross/Net</th>
                      <th className="px-2 py-2.5 text-right">Rate/g</th>
                      <th className="px-2 py-2.5 text-right">Making</th>
                      <th className="px-2 py-2.5 text-right">Stone</th>
                      <th className="px-2 py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payload.items.map((item, idx) => {
                      const l = totals.lineTotals[idx];
                      return (
                        <tr key={item.id} className="border-t border-[#efe1c8]">
                          <td className="px-2 py-2.5 text-[#7a5b4e]">{idx + 1}</td>
                          <td className="px-2 py-2.5">
                            <p className="font-semibold text-[#241B19]">{item.description}{item.qty > 1 ? ` × ${item.qty}` : ""}</p>
                            <p className="text-[10px] text-[#826356]">
                              {item.sku ? `SKU: ${item.sku} · ` : ""}HSN: {item.hsnCode}{item.huid ? ` · HUID: ${item.huid}` : ""}
                            </p>
                          </td>
                          <td className="px-2 py-2.5 text-center font-bold text-[#590f1e]">{item.purity}</td>
                          <td className="px-2 py-2.5 text-right whitespace-nowrap">
                            {item.grossWeight.toFixed(2)}g / <strong>{item.netWeight.toFixed(2)}g</strong>
                          </td>
                          <td className="px-2 py-2.5 text-right whitespace-nowrap">{formatINR(item.ratePerGram)}</td>
                          <td className="px-2 py-2.5 text-right whitespace-nowrap">
                            {formatINR(l.making)}
                            <span className="block text-[9px] text-[#826356]">
                              {item.makingChargeType === "percent" ? `${item.makingChargeValue}%` : item.makingChargeType === "per_gram" ? `₹${item.makingChargeValue}/g` : "Flat"}
                            </span>
                          </td>
                          <td className="px-2 py-2.5 text-right whitespace-nowrap">{formatINR(l.stoneValue)}</td>
                          <td className="px-2 py-2.5 text-right font-bold text-[#590f1e] whitespace-nowrap">{formatINR(l.lineTotal)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Totals & Amount in Words */}
              <div className="grid gap-4 sm:grid-cols-[1.2fr_.8fr]">
                <div className="space-y-3">
                  <div className="rounded-lg border border-[#e6d5bb] bg-[#fffaf0] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#986530]">Amount in Words</p>
                    <p className="mt-1 font-serif text-sm font-semibold text-[#590f1e]">{numberToIndianWords(totals.grandTotal)}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-[#6e5245]">
                    <span>Gross Wt: <strong className="text-[#241B19]">{totals.totalGrossWeight.toFixed(2)}g</strong></span>
                    <span>Net Wt: <strong className="text-[#590f1e]">{totals.totalNetWeight.toFixed(2)}g</strong></span>
                    <span>Payment: <strong className="text-[#241B19]">{payload.paymentMode}</strong></span>
                  </div>
                  {needsPan && (
                    <p className="rounded border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[10px] font-semibold text-amber-900">
                      Reminder: PAN Card is mandatory for jewellery transactions of ₹2,00,000 or more (IT Rule 114B).
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-[10px] text-[#7a5b4e]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#986530]" />
                    <span>BIS Hallmarked Purity Guarantee · Transparent Weight &amp; Making Breakdown</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-lg border border-[#e6d5bb] bg-[#fbf6ee]">
                  <dl className="divide-y divide-[#efe1c8] text-[11px]">
                    <div className="flex justify-between px-3 py-1.5">
                      <dt className="text-[#6e5245]">Taxable Subtotal</dt>
                      <dd className="font-semibold">{formatINR(totals.grossSubtotal)}</dd>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between px-3 py-1.5 text-emerald-800">
                        <dt>Discount</dt>
                        <dd>- {formatINR(totals.discount)}</dd>
                      </div>
                    )}
                    {payload.supplyType === "intra" ? (
                      <>
                        <div className="flex justify-between px-3 py-1.5">
                          <dt className="text-[#6e5245]">CGST (1.5%)</dt>
                          <dd>{formatINR(totals.cgst)}</dd>
                        </div>
                        <div className="flex justify-between px-3 py-1.5">
                          <dt className="text-[#6e5245]">SGST (1.5%)</dt>
                          <dd>{formatINR(totals.sgst)}</dd>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between px-3 py-1.5">
                        <dt className="text-[#6e5245]">IGST (3.0%)</dt>
                        <dd>{formatINR(totals.igst)}</dd>
                      </div>
                    )}
                    {totals.oldGoldDeduction > 0 && (
                      <div className="flex justify-between px-3 py-1.5 text-[#8c3d3d]">
                        <dt>Old Gold Exchange ({payload.oldGoldWeight}g)</dt>
                        <dd>- {formatINR(totals.oldGoldDeduction)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between bg-[#590f1e] px-3 py-2.5 text-sm font-bold text-[#f7dca8]">
                      <dt>{payload.docType === "estimate" ? "Estimated Total" : "Grand Total"}</dt>
                      <dd>{formatINR(totals.grandTotal)}</dd>
                    </div>
                    {totals.advancePaid > 0 && (
                      <>
                        <div className="flex justify-between px-3 py-1.5">
                          <dt className="text-[#6e5245]">Advance / Paid</dt>
                          <dd>{formatINR(totals.advancePaid)}</dd>
                        </div>
                        <div className="flex justify-between px-3 py-1.5 font-bold text-[#590f1e]">
                          <dt>Balance Due</dt>
                          <dd>{formatINR(totals.balanceDue)}</dd>
                        </div>
                      </>
                    )}
                  </dl>
                </div>
              </div>

              {/* Footer: Terms + Signatory */}
              <div className="flex flex-col justify-between gap-4 border-t border-dashed border-[#d6bc93] pt-4 sm:flex-row sm:items-end">
                <div className="max-w-md space-y-1 text-[10px] leading-4 text-[#765548]">
                  <p><strong className="text-[#590f1e]">Terms &amp; Conditions:</strong> {payload.terms}</p>
                  {payload.notes && <p><strong className="text-[#590f1e]">Note:</strong> {payload.notes}</p>}
                  <p className="inline-flex items-center gap-1 font-medium text-[#986530]">
                    <Sparkles className="h-3 w-3" /> Delhi NCR · Chhapra · Siwan
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[11px] font-semibold text-[#590f1e]">For {payload.sellerName}</p>
                  <div className="mt-7 border-t border-[#986530] pt-1 text-[10px] text-[#7a5b4e]">Authorized Signatory</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
