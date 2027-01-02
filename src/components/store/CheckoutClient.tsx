"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  Tag,
  ShieldCheck,
  Gift,
  CreditCard,
  Building2,
  Store,
  Printer,
  PackageCheck,
} from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import {
  calculatePriceBreakdown,
  calculateCartTotals,
  cartItemKey,
  formatINR,
  getProductPricingSpec,
  numberToIndianWords,
} from "@/lib/pricing";
import { applyDiscountWithGst } from "@/lib/coupons";
import { INDIAN_STATES } from "@/lib/invoice-types";

interface ConfirmedOrder {
  orderNumber: string;
  grandTotal: number;
  discount: number;
  couponCode: string | null;
  paymentMethod: string;
  razorpayConfigured: boolean;
  emailSent: boolean;
  customerPhone: string;
  assignedPartner?: {
    partnerName: string;
    partnerCity: string;
  } | null;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

function loadRazorpayCheckout(): Promise<boolean> {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutClient() {
  const { cart, catalogItems, rates, giftWrap, giftMessage, setGiftWrap, setGiftMessage, clearCart } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("Delhi (07)");
  const [pan, setPan] = useState("");
  const [gstin, setGstin] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "bank_transfer" | "cod">("razorpay");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; title?: string } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `ssj_web_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }
    return idempotencyKeyRef.current;
  };

  const byId = new Map(catalogItems.map((i) => [i.id, i]));
  const rows = cart
    .map((entry) => {
      const item = byId.get(entry.id);
      if (!item) return null;
      const spec = getProductPricingSpec(item);
      const breakdown = calculatePriceBreakdown(spec, rates);
      return { entry, item, spec, breakdown };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  const supplyType: "intra" | "inter" = state === "Delhi (07)" ? "intra" : "inter";
  const baseTotals = calculateCartTotals(
    rows.map((r) => ({ breakdown: r.breakdown, qty: r.entry.qty })),
    supplyType
  );
  const finalTotals = applyDiscountWithGst(baseTotals.subtotal, appliedCoupon?.discount ?? 0, supplyType);
  const panRequired = finalTotals.grandTotal >= 200000;

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal: baseTotals.subtotal,
          makingTotal: baseTotals.makingTotal,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponMsg({ ok: false, text: data.reason || "Invalid coupon code." });
      } else {
        setAppliedCoupon({ code: data.code, discount: data.discount, title: data.title });
        setCouponMsg({ ok: true, text: `Applied ${data.code}: Saved ${formatINR(data.discount)}!` });
      }
    } catch {
      setCouponMsg({ ok: false, text: "Could not verify coupon right now." });
    } finally {
      setCouponBusy(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (rows.length === 0) return;
    if (panRequired && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan.trim().toUpperCase())) {
      setError("PAN card number (e.g. ABCDE1234F) is mandatory for jewellery orders of ₹2,00,000 or more (IT Rule 114B).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": getIdempotencyKey(),
        },
        body: JSON.stringify({
          items: rows.map((r) => ({ productId: r.item.id, qty: r.entry.qty, size: r.entry.size || undefined })),
          name,
          email,
          phone,
          pan: pan.trim().toUpperCase() || undefined,
          gstin: gstin.trim().toUpperCase() || undefined,
          address,
          city,
          pincode,
          state,
          couponCode: appliedCoupon?.code || undefined,
          giftWrap,
          giftMessage: giftWrap ? giftMessage.trim() : undefined,
          paymentMethod,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.couponRejected) {
          setAppliedCoupon(null);
          setCouponMsg({ ok: false, text: data.error || "Coupon is no longer valid." });
          idempotencyKeyRef.current = null;
        }
        throw new Error(data.error || "Order could not be placed.");
      }

      // Create and complete the Razorpay payment only after the server has created
      // the order. The access token prevents another browser from paying/updating it.
      if (paymentMethod === "razorpay" && data.razorpayConfigured) {
        const payRes = await fetch("/api/payments/razorpay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber: data.orderNumber, accessToken: data.accessToken }),
        });
        const payData = await payRes.json();
        if (!payRes.ok || !payData.configured) throw new Error(payData.error || "Online payment could not be initialized.");

        const loaded = await loadRazorpayCheckout();
        if (!loaded || !window.Razorpay) throw new Error("Secure payment window could not be loaded. Please retry or choose another payment method.");

        await new Promise<void>((resolve, reject) => {
          const checkout = new window.Razorpay!({
            key: payData.keyId,
            amount: payData.amount,
            currency: payData.currency || "INR",
            name: "Shri Swami Jewellers",
            description: `Order ${data.orderNumber}`,
            order_id: payData.razorpayOrderId,
            prefill: { name, email, contact: phone },
            notes: { orderNumber: data.orderNumber },
            theme: { color: "#650D1B" },
            handler: async (response: unknown) => {
              try {
                const payment = response as { razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string };
                const verifyRes = await fetch("/api/payments/razorpay/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    orderNumber: data.orderNumber,
                    accessToken: data.accessToken,
                    razorpay_order_id: payment.razorpay_order_id,
                    razorpay_payment_id: payment.razorpay_payment_id,
                    razorpay_signature: payment.razorpay_signature,
                  }),
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok) throw new Error(verifyData.error || "Payment verification failed.");
                resolve();
              } catch (verifyError) {
                reject(verifyError instanceof Error ? verifyError : new Error("Payment verification failed."));
              }
            },
          });
          checkout.on("payment.failed", () => reject(new Error("Payment was not completed. Your order is saved and can be paid again from the confirmation link.")));
          checkout.open();
        });
      }

      setConfirmed({
        orderNumber: data.orderNumber,
        grandTotal: data.grandTotal,
        discount: data.discount || 0,
        couponCode: data.couponCode || null,
        paymentMethod: data.paymentMethod,
        razorpayConfigured: Boolean(data.razorpayConfigured),
        emailSent: Boolean(data.emailSent),
        customerPhone: phone,
        assignedPartner: data.assignedPartner ?? null,
      });
      idempotencyKeyRef.current = null;
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <main className="min-h-screen bg-[#fbf6ee] py-14 text-[#241B19]">
        <div className="mx-auto max-w-2xl px-4">
          <div className="rounded-2xl border-2 border-[#C6A15B] bg-white p-8 text-center shadow-lg">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
            <p className="mt-4 text-xs font-bold uppercase tracking-[.2em] text-[#986530]">Shri Swami Jewellers</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#590f1e]">Order Placed Successfully!</h1>
            <p className="mt-3 text-sm text-[#58443b]">
              Order Number: <strong className="font-mono text-[#590f1e]">{confirmed.orderNumber}</strong>
            </p>
            <p className="mt-1 text-lg font-bold text-[#590f1e]">Grand Total: {formatINR(confirmed.grandTotal)}</p>
            {confirmed.couponCode && (
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                Coupon {confirmed.couponCode} applied — Saved {formatINR(confirmed.discount)}
              </p>
            )}
            <div className="mt-5 rounded-xl border border-[#eadcc6] bg-[#fffaf0] p-4 text-left text-xs leading-6 text-[#58443b]">
              <p>
                <strong>Email Confirmation:</strong>{" "}
                {confirmed.emailSent
                  ? "Sent to your inbox with order & GST summary."
                  : "Saved in our order system. Our team will confirm directly via WhatsApp/Phone."}
              </p>
              <p className="mt-1">
                <strong>Payment Status:</strong>{" "}
                {confirmed.paymentMethod === "razorpay" && !confirmed.razorpayConfigured
                  ? "Pending Confirmation — online Razorpay keys are not active yet. We will share verified UPI / Bank details after weight confirmation."
                  : `Pending (${confirmed.paymentMethod.replace("_", " ").toUpperCase()})`}
              </p>
              {confirmed.assignedPartner && (
                <p className="mt-1">
                  <strong>Assigned Partner:</strong> {confirmed.assignedPartner.partnerName} ({confirmed.assignedPartner.partnerCity})
                </p>
              )}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/track-order?order=${encodeURIComponent(confirmed.orderNumber)}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#650D1B] px-5 text-sm font-semibold text-white hover:bg-[#4b0914]"
              >
                <PackageCheck className="h-4 w-4" /> Track Order
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#C18A32] bg-[#fff8ec] px-5 text-sm font-semibold text-[#590f1e] hover:bg-[#f6ebd4]"
              >
                <Printer className="h-4 w-4" /> Print Summary
              </button>
              <a
                href={`https://wa.me/918595355297?text=${encodeURIComponent(
                  `Hello Shri Swami Jewellers, I placed order ${confirmed.orderNumber} (${formatINR(confirmed.grandTotal)}). Please confirm availability and payment steps.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Confirm on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-10 text-[#241B19] lg:py-14">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5d4ba] pb-5">
          <div>
            <Link href="/cart" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#986530] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Cart
            </Link>
            <h1 className="mt-1 font-serif text-4xl font-semibold text-[#590f1e]">Secure Checkout</h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9c196] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#590f1e]">
            <Lock className="h-3.5 w-3.5 text-[#986530]" /> Server-Verified Live IBJA GST Pricing
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="my-14 rounded-2xl border border-[#e5d4ba] bg-white p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">No items to checkout</h2>
            <p className="mt-2 text-sm text-[#765548]">Add jewellery designs to your cart before proceeding to checkout.</p>
            <Link href="/gallery" className="mt-6 inline-flex rounded bg-[#650D1B] px-6 py-3 text-sm font-semibold text-white">
              Browse Jewellery
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_.75fr] lg:items-start">
            <div className="space-y-6">
              {/* Customer & Shipping */}
              <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
                <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">1. Delivery & Billing Details</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#590f1e]">
                    Full Name *
                    <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer Name" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    Mobile / WhatsApp *
                    <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98XXXXXXXX" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e] sm:col-span-2">
                    Email Address *
                    <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e] sm:col-span-2">
                    Complete Delivery Address *
                    <textarea required rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/Flat no., Street, Landmark" className="mt-1 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 py-2 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    City *
                    <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Delhi / Chhapra / Siwan" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    PIN Code *
                    <input required maxLength={6} value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))} placeholder="110001" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    State / Place of Supply *
                    <select value={state} onChange={(e) => setState(e.target.value)} className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none">
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    PAN Card {panRequired ? "* (Mandatory ≥ ₹2L)" : "(Optional)"}
                    <input required={panRequired} maxLength={10} value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal uppercase focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    Customer GSTIN (Optional)
                    <input maxLength={15} value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} placeholder="For business tax invoice" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal uppercase focus:border-[#590f1e] focus:outline-none" />
                  </label>
                  <label className="text-xs font-semibold text-[#590f1e]">
                    Order / Sizing Notes (Optional)
                    <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Preferred delivery window or engraving" className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none" />
                  </label>
                </div>
                {panRequired && (
                  <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    Under IT Rule 114B, PAN Card is mandatory for jewellery purchases of ₹2,00,000 or more.
                  </p>
                )}
              </section>

              {/* Gifting */}
              <section className="rounded-2xl border border-[#e5d4ba] bg-[#fffaf0] p-5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="mt-1 h-4 w-4 accent-[#650D1B]" />
                  <div>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#590f1e]">
                      <Gift className="h-4 w-4 text-[#986530]" /> Complimentary Maroon &amp; Gold Gift Box + Note
                    </span>
                    <p className="text-xs text-[#7a5b4e]">Free presentation box &amp; handwritten gift card on request.</p>
                  </div>
                </label>
                {giftWrap && (
                  <textarea rows={2} maxLength={200} value={giftMessage} onChange={(e) => setGiftMessage(e.target.value)} placeholder="Write your personalized message (max 200 chars)" className="mt-3 w-full rounded border border-[#decbb0] bg-white px-3 py-2 text-sm focus:border-[#590f1e] focus:outline-none" />
                )}
              </section>

              {/* Payment Method */}
              <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
                <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">2. Payment Method</h2>
                <div className="mt-4 grid gap-3">
                  {[
                    {
                      id: "razorpay" as const,
                      icon: CreditCard,
                      title: "Online UPI / Card / NetBanking (Razorpay)",
                      desc: "Instant secure payment once Razorpay keys are active; otherwise saves order for payment link confirmation.",
                    },
                    {
                      id: "bank_transfer" as const,
                      icon: Building2,
                      title: "UPI / NEFT / RTGS after Weight Verification",
                      desc: "Recommended for bridal & heavy orders — pay exact final hallmarked net weight amount.",
                    },
                    {
                      id: "cod" as const,
                      icon: Store,
                      title: "Showroom Pickup / Pay on Delivery (Eligible Areas)",
                      desc: "Available in Delhi NCR, Chhapra & Siwan with prior confirmation.",
                    },
                  ].map(({ id, icon: Icon, title, desc }) => (
                    <label
                      key={id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${
                        paymentMethod === id ? "border-[#650D1B] bg-[#fffaf0]" : "border-[#eadcc6] hover:border-[#d5bc92]"
                      }`}
                    >
                      <input type="radio" name="paymentMethod" checked={paymentMethod === id} onChange={() => setPaymentMethod(id)} className="mt-1 accent-[#650D1B]" />
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#986530]" />
                      <div>
                        <p className="text-sm font-semibold text-[#590f1e]">{title}</p>
                        <p className="mt-0.5 text-xs text-[#6e5245]">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            {/* Order Summary */}
            <aside className="rounded-2xl border border-[#dfc8a0] bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">Order Summary</h2>
              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto border-b border-[#efe1c8] pb-4">
                {rows.map(({ entry, item, spec, breakdown }) => (
                  <div key={cartItemKey(entry.id, entry.size)} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f6efe4]">
                      <Image src={item.image} alt={item.title} fill unoptimized className="object-contain p-1" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#590f1e]">{item.title}</p>
                      <p className="text-[11px] text-[#7a5b4e]">
                        {spec.purity} · Qty {entry.qty}{entry.size ? ` · Size ${entry.size}` : ""}
                      </p>
                    </div>
                    <p className="text-xs font-bold text-[#590f1e]">{formatINR(breakdown.subtotal * entry.qty)}</p>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="mt-4 border-b border-[#efe1c8] pb-4">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#590f1e]">
                  <Tag className="h-3.5 w-3.5 text-[#986530]" /> Promo / Coupon Code
                </p>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="WELCOME500 / FESTIVE10"
                    className="h-9 flex-1 rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-xs uppercase focus:border-[#590f1e] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={couponBusy}
                    onClick={handleApplyCoupon}
                    className="h-9 rounded bg-[#590f1e] px-3.5 text-xs font-semibold text-white hover:bg-[#410a15] disabled:opacity-60"
                  >
                    {couponBusy ? "..." : "Apply"}
                  </button>
                </div>
                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponMsg(null);
                      setCouponInput("");
                    }}
                    className="mt-1 text-[11px] font-semibold text-red-700 hover:underline"
                  >
                    Remove {appliedCoupon.code}
                  </button>
                )}
                {couponMsg && (
                  <p className={`mt-1.5 text-[11px] font-medium ${couponMsg.ok ? "text-emerald-700" : "text-red-700"}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>

              <dl className="mt-4 space-y-2 border-b border-[#efe1c8] pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#6e5245]">Metal + Making + Stone</dt>
                  <dd>{formatINR(baseTotals.subtotal)}</dd>
                </div>
                {finalTotals.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Coupon Discount ({appliedCoupon?.code})</dt>
                    <dd>−{formatINR(finalTotals.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[#6e5245]">Taxable Subtotal</dt>
                  <dd>{formatINR(finalTotals.taxableSubtotal)}</dd>
                </div>
                {supplyType === "intra" ? (
                  <>
                    <div className="flex justify-between">
                      <dt className="text-[#6e5245]">CGST (1.5%)</dt>
                      <dd>{formatINR(finalTotals.cgst)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#6e5245]">SGST (1.5%)</dt>
                      <dd>{formatINR(finalTotals.sgst)}</dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <dt className="text-[#6e5245]">IGST (3%)</dt>
                    <dd>{formatINR(finalTotals.igst)}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-4 flex justify-between text-xl font-bold text-[#590f1e]">
                <span>Grand Total</span>
                <span>{formatINR(finalTotals.grandTotal)}</span>
              </div>
              <p className="mt-1 text-[11px] italic text-[#7a5b4e]">{numberToIndianWords(finalTotals.grandTotal)}</p>

              {error && (
                <p className="mt-4 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#650D1B] px-5 text-sm font-semibold text-white hover:bg-[#4b0914] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                {submitting ? "Placing Order..." : `Place Order (${formatINR(finalTotals.grandTotal)})`}
              </button>
              <p className="mt-3 text-[11px] leading-5 text-[#7a5b4e]">
                Prices are re-verified server-side against live IBJA metal rates and coupon eligibility. Insured dispatch from Delhi NCR, Chhapra &amp; Siwan.
              </p>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
