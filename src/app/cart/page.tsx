"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  MessageCircle,
  ArrowRight,
  Mail,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Gift,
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
import { INDIAN_STATES } from "@/lib/invoice-types";

export default function CartPage() {
  const { cart, catalogItems, rates, giftWrap, giftMessage, setGiftWrap, setGiftMessage, updateQty, removeFromCart, clearCart } = useStore();
  const [estOpen, setEstOpen] = useState(false);
  const [estName, setEstName] = useState("");
  const [estEmail, setEstEmail] = useState("");
  const [estPhone, setEstPhone] = useState("");
  const [estState, setEstState] = useState("Delhi (07)");
  const [estSending, setEstSending] = useState(false);
  const [estStatus, setEstStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!estOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEstOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [estOpen]);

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

  const { metalTotal, makingTotal, stoneTotal, subtotal, cgst, sgst, igst, total } = calculateCartTotals(
    rows.map((r) => ({ breakdown: r.breakdown, qty: r.entry.qty })),
    estState === "Delhi (07)" ? "intra" : "inter"
  );
  const giftNote = giftWrap
    ? `\nComplimentary Gift Wrap: Yes${giftMessage.trim() ? ` (Card: "${giftMessage.trim()}")` : ""}`
    : "";

  const waMessage = `Hello Shri Swami Jewellers, I would like to place an order enquiry:\n${rows
    .map(
      (r, idx) =>
        `${idx + 1}. ${r.item.title} (${r.spec.sku}, ${r.spec.purity}, ~${r.spec.netWeightGrams}g${r.entry.size ? `, Size ${r.entry.size}` : ""}) × ${r.entry.qty} = ${formatINR(r.breakdown.subtotal * r.entry.qty)}`
    )
    .join("\n")}${giftNote}\n\nTaxable Subtotal: ${formatINR(subtotal)}\n${
    estState === "Delhi (07)"
      ? `CGST (1.5%): ${formatINR(cgst)}\nSGST (1.5%): ${formatINR(sgst)}`
      : `IGST (3%): ${formatINR(igst)}`
  }\nEstimated Grand Total: ${formatINR(total)}`;

  const totalQty = rows.reduce((a, r) => a + r.entry.qty, 0);
  const isIntra = estState === "Delhi (07)";

  const handleRequestEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rows.length === 0) return;
    setEstStatus(null);
    setEstSending(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: rows.map((r) => ({
            productId: r.item.id,
            qty: r.entry.qty,
            size: r.entry.size || undefined,
          })),
          name: estName,
          email: estEmail,
          phone: estPhone,
          state: estState,
          giftWrap,
          giftMessage: giftWrap ? giftMessage.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send estimate.");
      setEstStatus({
        type: "ok",
        text: `Official estimate ${data.estimateNumber} has been sent to ${estEmail}! Please check your inbox.`,
      });
      setEstName("");
      setEstPhone("");
    } catch (err) {
      setEstStatus({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to send estimate.",
      });
    } finally {
      setEstSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-10 text-[#241B19] lg:py-14">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5d4ba] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">Shri Swami Jewellers</p>
            <h1 className="mt-1 font-serif text-4xl font-semibold text-[#590f1e]">Shopping Cart</h1>
          </div>
          {rows.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-[#8c3d3d] hover:underline"
            >
              Clear cart
            </button>
          )}
        </div>

        <p className="mt-4 rounded-lg border border-[#e6d5bb] bg-[#fffaf0] px-4 py-2.5 text-xs font-medium text-[#795027]">
          {rates.isLive ? "Live IBJA Benchmark Rates Applied" : "Indicative Metal Rates Applied"} · 24K Gold: {formatINR(rates.gold24k)}/g · 22K Gold: {formatINR(rates.gold22k)}/g · 18K Gold: {formatINR(rates.gold18k)}/g · Silver 925: {formatINR(rates.silver925, true)}/g
        </p>

        {rows.length === 0 ? (
          <div className="my-16 flex flex-col items-center rounded-2xl border border-[#e5d4ba] bg-white px-6 py-16 text-center">
            <ShoppingBag className="mb-4 h-14 w-14 text-[#c8ab7c]" strokeWidth={1.25} />
            <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">Your jewellery cart is empty</h2>
            <p className="mt-2 max-w-md text-sm text-[#765548]">Browse our gold, bridal, silver, and custom collections to add designs and get live price estimates.</p>
            <Link
              href="/gallery"
              className="mt-6 inline-flex items-center gap-2 rounded bg-[#650D1B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4b0914]"
            >
              Explore Gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_.65fr] lg:items-start">
            <div className="space-y-4">
              {rows.map(({ entry, item, spec, breakdown }) => (
                <article key={cartItemKey(entry.id, entry.size)} className="flex flex-col gap-4 rounded-2xl border border-[#e5d4ba] bg-white p-4 sm:flex-row">
                  <Link href={`/product/${item.id}`} className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#f6efe4] sm:h-32 sm:w-32">
                    <Image src={item.image} alt={item.title} fill unoptimized className="object-contain p-1.5" />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <Link href={`/product/${item.id}`} className="font-serif text-xl font-semibold text-[#590f1e] hover:underline">
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.id, entry.size)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#8c6c5d] hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" /> Remove
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#7a5b4e]">
                        SKU: {spec.sku} · {spec.purity} · Net Wt: ~{spec.netWeightGrams}g{entry.size ? ` · Size: ${entry.size}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[#6e5245]">
                        Metal: {formatINR(breakdown.metalValue)} · Making: {formatINR(breakdown.makingCharges)}
                        {breakdown.stoneValue > 0 ? ` · Stone: ${formatINR(breakdown.stoneValue)}` : ""} · Unit Subtotal: {formatINR(breakdown.subtotal)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f2e8d7] pt-3">
                      <div className="inline-flex items-center rounded-md border border-[#decbb0]">
                        <button type="button" onClick={() => updateQty(entry.id, entry.qty - 1, entry.size)} className="px-3 py-1.5 text-[#650D1B] hover:bg-[#fbf5ea]" aria-label="Decrease quantity">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold">{entry.qty}</span>
                        <button type="button" onClick={() => updateQty(entry.id, entry.qty + 1, entry.size)} className="px-3 py-1.5 text-[#650D1B] hover:bg-[#fbf5ea]" aria-label="Increase quantity">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="font-serif text-2xl font-bold text-[#590f1e]">{formatINR(breakdown.subtotal * entry.qty)}</p>
                    </div>
                  </div>
                </article>
              ))}

              {/* Gifting Options (Giva-style) */}
              <div className="rounded-2xl border border-[#e5d4ba] bg-[#fffaf0] p-5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#650D1B]"
                  />
                  <div>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#590f1e]">
                      <Gift className="h-4 w-4 text-[#986530]" /> Add Complimentary Gift Box &amp; Personalized Card
                    </span>
                    <p className="mt-0.5 text-xs text-[#7a5b4e]">
                      Delivered in our signature maroon &amp; gold box with ribbon wrapping and a handwritten note (free on request).
                    </p>
                  </div>
                </label>
                {giftWrap && (
                  <label className="mt-3 block text-xs font-semibold text-[#590f1e]">
                    Gift Message (Optional, max 200 characters)
                    <textarea
                      rows={2}
                      maxLength={200}
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value)}
                      placeholder="Happy Anniversary! With love..."
                      className="mt-1 w-full rounded border border-[#decbb0] bg-white px-3 py-2 text-sm font-normal text-[#241B19] focus:border-[#590f1e] focus:outline-none"
                    />
                  </label>
                )}
              </div>
            </div>

            <aside className="rounded-2xl border border-[#dfc8a0] bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">Price Summary</h2>
              <dl className="mt-4 space-y-2.5 border-b border-[#efe1c8] pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#6e5245]">Total Metal Value</dt>
                  <dd className="font-medium">{formatINR(metalTotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6e5245]">Total Making Charges</dt>
                  <dd className="font-medium">{formatINR(makingTotal)}</dd>
                </div>
                {stoneTotal > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#6e5245]">Stone / Meenakari</dt>
                    <dd className="font-medium">{formatINR(stoneTotal)}</dd>
                  </div>
                )}
                {isIntra ? (
                  <>
                    <div className="flex justify-between">
                      <dt className="text-[#6e5245]">CGST (1.5%)</dt>
                      <dd className="font-medium">{formatINR(cgst)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#6e5245]">SGST (1.5%)</dt>
                      <dd className="font-medium">{formatINR(sgst)}</dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <dt className="text-[#6e5245]">IGST (3%)</dt>
                    <dd className="font-medium">{formatINR(igst)}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-4 flex justify-between text-lg font-bold text-[#590f1e]">
                <span>Estimated Total</span>
                <span>{formatINR(total)}</span>
              </div>
              <p className="mt-1 text-[11px] italic text-[#7a5b4e]">{numberToIndianWords(total)}</p>

              <Link
                href="/checkout"
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#650D1B] px-5 text-sm font-semibold text-white hover:bg-[#4b0914]"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`https://wa.me/918595355297?text=${encodeURIComponent(waMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-4 w-4" /> Confirm Order on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setEstStatus(null);
                  setEstOpen(true);
                }}
                className="mt-2.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-[#C18A32] bg-[#fff8ec] px-5 text-sm font-semibold text-[#590f1e] hover:bg-[#f6ebd4]"
              >
                <Mail className="h-4 w-4 text-[#986530]" /> Request Official Estimate
              </button>
              <p className="mt-3 text-[11px] leading-5 text-[#7a5b4e]">
                Apply promo codes (like <strong>WELCOME500</strong>, <strong>FESTIVE10</strong>, <strong>HERITAGE1966</strong>) at checkout. Final price is verified on exact hallmarked weight and live IBJA rates.
              </p>
            </aside>
          </div>
        )}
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
            aria-label="Request Official Cart Price Estimate"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#efe1c8] pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#986530]">Shri Swami Jewellers</p>
                <h2 className="mt-0.5 font-serif text-xl font-semibold text-[#590f1e]">Get Official Cart Estimate</h2>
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

            <div className="mt-3 rounded-lg border border-[#e6d5bb] bg-[#fffaf0] px-3 py-2 text-xs text-[#6e5245]">
              <p className="font-semibold text-[#590f1e]">
                {totalQty} {totalQty === 1 ? "item" : "items"} · Estimated Total: {formatINR(total)}
              </p>
              <p className="mt-0.5 text-[11px]">
                Includes {isIntra ? "CGST (1.5%) + SGST (1.5%)" : "IGST (3%)"} GST breakdown formatted for Gmail, Outlook &amp; Print.
              </p>
            </div>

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
              <label className="block text-xs font-semibold text-[#590f1e]">
                State / Place of Supply
                <select
                  value={estState}
                  onChange={(e) => setEstState(e.target.value)}
                  className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm text-[#241B19] focus:border-[#590f1e] focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              {estStatus && (
                <p
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                    estStatus.type === "ok"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-red-300 bg-red-50 text-red-900"
                  }`}
                >
                  {estStatus.type === "ok" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{estStatus.text}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={estSending}
                className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#650D1B] px-5 text-sm font-semibold text-white hover:bg-[#4b0914] disabled:opacity-60"
              >
                {estSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {estSending ? "Sending Estimate..." : "Send Official Estimate to Email"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
