"use client";

import React, { useState } from "react";
import { Heart, ShoppingBag, MessageCircle, ShieldCheck, Scale, Sparkles, Mail, X, CheckCircle2, AlertCircle, Loader2, Ruler } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { calculatePriceBreakdown, formatINR, getProductPricingSpec } from "@/lib/pricing";

interface ProductActionsProps {
  item: {
    id: string;
    title: string;
    category: string;
    description?: string;
  };
  discussionUrl: string;
}

export default function ProductActions({ item, discussionUrl }: ProductActionsProps) {
  const { rates, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [size, setSize] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [estOpen, setEstOpen] = useState(false);
  const [estName, setEstName] = useState("");
  const [estEmail, setEstEmail] = useState("");
  const [estPhone, setEstPhone] = useState("");
  const [estSending, setEstSending] = useState(false);
  const [estStatus, setEstStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleRequestEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstStatus(null);
    setEstSending(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.id,
          name: estName,
          email: estEmail,
          phone: estPhone,
          size: size || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send estimate.");
      setEstStatus({
        type: "ok",
        text: `Estimate ${data.estimateNumber} sent to ${estEmail}! Please check your inbox.`,
      });
      setEstName("");
      setEstPhone("");
    } catch (err) {
      setEstStatus({ type: "err", text: err instanceof Error ? err.message : "Failed to send estimate." });
    } finally {
      setEstSending(false);
    }
  };
  const wishlisted = isWishlisted(item.id);
  const spec = getProductPricingSpec(item);
  const breakdown = calculatePriceBreakdown(spec, rates);

  const showSizes = item.category === "rings" || item.category === "bangles" || item.category === "silver";
  const sizeOptions =
    item.category === "rings"
      ? ["10", "12", "14", "16", "18", "20", "22"]
      : ["2.2", "2.4", "2.6", "2.8", "Free Size"];

  return (
    <div className="mt-6 space-y-5">
      {/* Live Dynamic Price Card */}
      <div className="rounded-xl border border-[#e2cfa9] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#986530]">
              {rates.isLive ? "Live IBJA Rate Estimate" : "Indicative Price Estimate"}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#590f1e]">{formatINR(breakdown.total)}</p>
          </div>
          <span className="rounded-full bg-[#fbf5ea] px-3 py-1 text-xs font-semibold text-[#7a4f22] ring-1 ring-[#e4d0ac]">
            {spec.purity} · {spec.sku}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#7a5b4e]">Inclusive of 3% GST (CGST 1.5% + SGST 1.5%). Final billing on actual weight at checkout.</p>

        {/* Price Breakdown Table */}
        <dl className="mt-4 divide-y divide-[#f2e8d7] border-t border-[#efe1c8] text-sm">
          <div className="flex justify-between py-2">
            <dt className="text-[#6e5245]">Metal Rate ({spec.purity})</dt>
            <dd className="font-medium text-[#241B19]">{formatINR(breakdown.metalRatePerGram, spec.metalType === "silver")}/g</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-[#6e5245]">Gross / Net Weight</dt>
            <dd className="font-medium text-[#241B19]">
              {spec.grossWeightGrams}g / <span className="font-semibold text-[#590f1e]">{spec.netWeightGrams}g</span>
            </dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-[#6e5245]">Metal Value</dt>
            <dd className="font-medium text-[#241B19]">{formatINR(breakdown.metalValue)}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-[#6e5245]">
              Making Charges ({spec.makingChargeType === "percent" ? `${spec.makingChargeValue}%` : `${formatINR(spec.makingChargeValue)}/g`})
            </dt>
            <dd className="font-medium text-[#241B19]">{formatINR(breakdown.makingCharges)}</dd>
          </div>
          {breakdown.stoneValue > 0 && (
            <div className="flex justify-between py-2">
              <dt className="text-[#6e5245]">Stone / Meenakari</dt>
              <dd className="font-medium text-[#241B19]">{formatINR(breakdown.stoneValue)}</dd>
            </div>
          )}
          <div className="flex justify-between py-2">
            <dt className="text-[#6e5245]">GST (3%)</dt>
            <dd className="font-medium text-[#241B19]">{formatINR(breakdown.gst)}</dd>
          </div>
        </dl>
      </div>

      {/* Size Selector */}
      {showSizes && (
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#7a5b4e]">Preferred Size (Optional)</p>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#590f1e] underline hover:text-[#986530]"
            >
              <Ruler className="h-3.5 w-3.5" /> Size Guide
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizeOptions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(size === s ? "" : s)}
                className={`min-w-11 rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  size === s
                    ? "border-[#590f1e] bg-[#590f1e] text-white"
                    : "border-[#decbb0] bg-white text-[#590f1e] hover:border-[#986530]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => addToCart(item.id, 1, size || undefined)}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-[#650D1B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#4d0914]"
        >
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(item.id)}
          aria-pressed={wishlisted}
          className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-md border px-5 text-sm font-semibold transition-colors ${
            wishlisted
              ? "border-[#b42318] bg-[#fef3f2] text-[#b42318]"
              : "border-[#d8c19c] bg-white text-[#590f1e] hover:bg-[#fbf5ea]"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          {wishlisted ? "Saved" : "Wishlist"}
        </button>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setEstStatus(null);
            setEstOpen(true);
          }}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#C18A32] bg-[#fff8ec] px-4 text-sm font-semibold text-[#590f1e] hover:bg-[#f6ebd4]"
        >
          <Mail className="h-4 w-4 text-[#986530]" /> Email Official Estimate
        </button>
        <a
          href={discussionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#986530] bg-white px-4 text-sm font-semibold text-[#590f1e] hover:bg-[#fbf5ea]"
        >
          <MessageCircle className="h-4 w-4" /> Discuss on WhatsApp
        </a>
      </div>

      {estOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={() => setEstOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border-2 border-[#C6A15B] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Email Official Price Estimate"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#efe1c8] pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#986530]">Shri Swami Jewellers</p>
                <h3 className="mt-0.5 font-serif text-xl font-semibold text-[#590f1e]">Get Official Price Estimate</h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEstOpen(false)}
                className="rounded-full p-1 text-[#7a5b4e] hover:bg-[#fbf5ea]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#6e5245]">
              Receive a formatted GST estimate for <strong className="text-[#590f1e]">{item.title}</strong> ({spec.purity}, ~{spec.netWeightGrams}g{size ? `, Size ${size}` : ""}) with full metal, making &amp; GST breakdown right in your Gmail or Outlook inbox.
            </p>

            <form onSubmit={handleRequestEstimate} className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-[#590f1e]">
                Full Name *
                <input
                  type="text"
                  required
                  value={estName}
                  onChange={(e) => setEstName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm text-[#241B19] focus:border-[#590f1e] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-semibold text-[#590f1e]">
                Email Address *
                <input
                  type="email"
                  required
                  value={estEmail}
                  onChange={(e) => setEstEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm text-[#241B19] focus:border-[#590f1e] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-semibold text-[#590f1e]">
                Phone / WhatsApp (Optional)
                <input
                  type="tel"
                  value={estPhone}
                  onChange={(e) => setEstPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm text-[#241B19] focus:border-[#590f1e] focus:outline-none"
                />
              </label>

              {estStatus && (
                <p
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                    estStatus.type === "ok"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-red-300 bg-red-50 text-red-900"
                  }`}
                >
                  {estStatus.type === "ok" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                  <span>{estStatus.text}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={estSending}
                className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#650D1B] px-5 text-sm font-semibold text-white hover:bg-[#4b0914] disabled:opacity-60"
              >
                {estSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {estSending ? "Sending Estimate..." : "Send Estimate to Email"}
              </button>
            </form>
          </div>
        </div>
      )}

      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Indian jewellery size guide"
            className="w-full max-w-md rounded-2xl border-2 border-[#C6A15B] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#efe1c8] pb-3">
              <h3 className="font-serif text-xl font-semibold text-[#590f1e]">
                {item.category === "rings" ? "Indian Ring Size Guide" : "Indian Bangle / Kada Size Guide"}
              </h3>
              <button
                type="button"
                aria-label="Close size guide"
                onClick={() => setSizeGuideOpen(false)}
                className="rounded-full p-1 text-[#7a5b4e] hover:bg-[#fbf5ea]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {item.category === "rings" ? (
              <table className="mt-4 w-full text-left text-xs">
                <thead className="border-b border-[#e6d5bb] bg-[#fbf5ea] text-[#590f1e]">
                  <tr>
                    <th className="px-3 py-2">Indian Size</th>
                    <th className="px-3 py-2">Inner Dia (mm)</th>
                    <th className="px-3 py-2">Circumference (mm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2e8d7]">
                  {[
                    ["10", "15.9", "50.0"],
                    ["12", "16.5", "51.9"],
                    ["14", "17.2", "54.0"],
                    ["16", "17.8", "56.0"],
                    ["18", "18.5", "58.1"],
                    ["20", "19.1", "60.0"],
                    ["22", "19.7", "62.0"],
                  ].map(([sz, dia, circ]) => (
                    <tr key={sz}>
                      <td className="px-3 py-2 font-semibold text-[#590f1e]">{sz}</td>
                      <td className="px-3 py-2">{dia} mm</td>
                      <td className="px-3 py-2">{circ} mm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="mt-4 w-full text-left text-xs">
                <thead className="border-b border-[#e6d5bb] bg-[#fbf5ea] text-[#590f1e]">
                  <tr>
                    <th className="px-3 py-2">Size</th>
                    <th className="px-3 py-2">Inner Dia (mm)</th>
                    <th className="px-3 py-2">Inner Dia (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2e8d7]">
                  {[
                    ["2.2", "54.0", '2.12"'],
                    ["2.4", "57.2", '2.25"'],
                    ["2.6", "60.3", '2.37"'],
                    ["2.8", "63.5", '2.50"'],
                  ].map(([sz, mm, inch]) => (
                    <tr key={sz}>
                      <td className="px-3 py-2 font-semibold text-[#590f1e]">{sz}</td>
                      <td className="px-3 py-2">{mm} mm</td>
                      <td className="px-3 py-2">{inch}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mt-3 text-[11px] leading-5 text-[#7a5b4e]">
              Unsure about your exact size? Choose no size or request a complimentary sizing check during your doorstep/showroom visit.
            </p>
          </div>
        </div>
      )}

      {/* Trust Badges */}
      <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] font-medium text-[#6e5245]">
        <div className="rounded-lg border border-[#eadbc5] bg-white/70 p-2.5">
          <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-[#986530]" />
          BIS Hallmarked
        </div>
        <div className="rounded-lg border border-[#eadbc5] bg-white/70 p-2.5">
          <Scale className="mx-auto mb-1 h-4 w-4 text-[#986530]" />
          Transparent Weight
        </div>
        <div className="rounded-lg border border-[#eadbc5] bg-white/70 p-2.5">
          <Sparkles className="mx-auto mb-1 h-4 w-4 text-[#986530]" />
          Custom Sizing
        </div>
      </div>
    </div>
  );
}
