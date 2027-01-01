"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Truck,
  Video,
  Sparkles,
  Scale,
  Award,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import ProductActions from "@/components/store/ProductActions";
import ProductReviews from "@/components/store/ProductReviews";
import { useStore } from "@/components/store/StoreProvider";
import { calculatePriceBreakdown, formatINR, type ProductPricingSpec } from "@/lib/pricing";

export interface ShowcaseSlide {
  key: string;
  label: string;
  src: string;
  alt: string;
}

interface ProductDetailClientProps {
  item: {
    id: string;
    title: string;
    category: string;
    description: string;
  };
  categoryLabel: string;
  spec: ProductPricingSpec;
  slides: ShowcaseSlide[];
  discussionUrl: string;
  craftStory: string;
  occasion: string;
  careNote: string;
}

export default function ProductDetailClient({
  item,
  categoryLabel,
  spec,
  slides,
  discussionUrl,
  craftStory,
  occasion,
  careNote,
}: ProductDetailClientProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const { rates, addToCart } = useStore();
  const activeSlide = slides[activeIdx] ?? slides[0];
  const liveTotal = calculatePriceBreakdown(spec, rates).total;
  const tryAtHomeHref = `/doorstep-service?product=${encodeURIComponent(item.id)}&sku=${encodeURIComponent(spec.sku)}&title=${encodeURIComponent(item.title)}#request-service`;

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      if (e.key === "ArrowRight") setActiveIdx((prev) => (prev + 1) % slides.length);
      if (e.key === "ArrowLeft") setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen, slides.length]);

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.replace(/\D/g, "");
    if (clean.length !== 6) {
      setPinMsg("Please enter a valid 6-digit Indian PIN code.");
      return;
    }
    if (/^(11|12|20)/.test(clean)) {
      setPinMsg("Eligible for Try-at-Home / Doorstep Assessment in Delhi NCR & insured 2–4 day delivery.");
    } else if (/^(841|842|843)/.test(clean)) {
      setPinMsg("Eligible for Chhapra / Siwan regional showroom pickup & doorstep support (1–3 days).");
    } else {
      setPinMsg("Eligible for insured pan-India courier dispatch in 5–7 business days with tamper-proof packaging.");
    }
  };

  return (
    <div className="space-y-12">
      {/* Main Split: Hero Showcase + Buy Panel */}
      <div className="grid gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-start">
        {/* Showcase Gallery */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-[#e1cda9] bg-[#f6efe4] shadow-md">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`Zoom ${activeSlide.alt}`}
              className="group relative block aspect-[4/3] w-full cursor-zoom-in sm:aspect-[4/4]"
            >
              <Image
                src={activeSlide.src}
                alt={activeSlide.alt}
                fill
                unoptimized
                priority
                className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#590f1e] shadow-sm">
                <ZoomIn className="h-3.5 w-3.5" /> Zoom
              </span>
            </button>
            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#590f1e]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[.12em] text-[#f7dca8]">
              {activeSlide.label}
            </span>
          </div>

          {slides.length > 1 && (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {slides.map((slide, idx) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`overflow-hidden rounded-xl border-2 bg-white text-left transition-all ${
                    idx === activeIdx
                      ? "border-[#650D1B] shadow-md"
                      : "border-[#e6d5bb] opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-[#f6efe4]">
                    <Image src={slide.src} alt={slide.alt} fill unoptimized className="object-contain p-1" />
                  </div>
                  <p className="truncate px-2 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[.1em] text-[#590f1e]">
                    {slide.label}
                  </p>
                </button>
              ))}
            </div>
          )}

          {/* Brand Promise Strip (Tanishq / Kalyan style) */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#e6d5bb] bg-white p-4 sm:grid-cols-4">
            {[
              { icon: ShieldCheck, title: "BIS Hallmarked", sub: "Purity Assured" },
              { icon: Award, title: "Since 1966", sub: "60+ Yrs Legacy" },
              { icon: Truck, title: "Insured Dispatch", sub: "Tamper-Proof" },
              { icon: Scale, title: "Fair Pricing", sub: "Live Rate Billing" },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="text-center">
                <Icon className="mx-auto h-5 w-5 text-[#986530]" />
                <p className="mt-1.5 text-xs font-bold text-[#590f1e]">{title}</p>
                <p className="text-[10px] text-[#7a5b4e]">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Buy Panel (CaratLane / BlueStone / Giva / Melorra style) */}
        <section className="lg:sticky lg:top-24">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">
            {categoryLabel} · {spec.sku}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#590f1e] sm:text-4xl">
            {item.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#6e5245]">{item.description}</p>

          <ProductActions item={item} discussionUrl={discussionUrl} />

          {/* Pincode Delivery & Try at Home (BlueStone / CaratLane style) */}
          <div className="mt-5 rounded-xl border border-[#e6d5bb] bg-white p-4 space-y-3">
            <form onSubmit={checkPincode} className="flex gap-2">
              <label className="relative flex-1">
                <span className="sr-only">Enter PIN code</span>
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#986530]" />
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter delivery PIN code"
                  className="h-10 w-full rounded border border-[#decbb0] bg-[#fdfbf8] pl-9 pr-3 text-sm focus:border-[#650D1B] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="h-10 rounded bg-[#590f1e] px-4 text-xs font-semibold text-white hover:bg-[#420a16]"
              >
                Check
              </button>
            </form>
            {pinMsg && (
              <p className="flex items-start gap-1.5 text-xs text-[#2d6a4f]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{pinMsg}</span>
              </p>
            )}
            <div className="flex flex-wrap gap-2 border-t border-[#f2e8d7] pt-3">
              <Link
                href={`/try-on?product=${encodeURIComponent(item.id)}`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-[#C18A32] bg-[#fff8ec] px-3 py-2 text-xs font-semibold text-[#590f1e] hover:bg-[#f6ebd4]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#b57828]" /> Try on Your Photo (Virtual Try-On)
              </Link>
              <Link
                href={tryAtHomeHref}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-[#e0cbb0] bg-[#fbf5ea] px-3 py-2 text-xs font-semibold text-[#590f1e] hover:bg-[#f4e6d0]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#986530]" /> Book Try-at-Home
              </Link>
              <a
                href={`https://wa.me/918595355297?text=${encodeURIComponent(`Hello, I want to book a live video call to see ${item.title} (${spec.sku}).`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-[#e0cbb0] bg-[#fbf5ea] px-3 py-2 text-xs font-semibold text-[#590f1e] hover:bg-[#f4e6d0]"
              >
                <Video className="h-3.5 w-3.5 text-[#986530]" /> Live Video Call
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Product Specifications & Heritage Story (Tanishq / Kalyan style) */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">Jewellery Specifications</h2>
          <dl className="mt-4 divide-y divide-[#f2e8d7] text-sm">
            {[
              ["SKU / Design Code", spec.sku],
              ["Metal & Purity", spec.metalType === "gold" ? `${spec.purity} Gold (Hallmarked)` : `${spec.purity} Pure Silver`],
              ["HSN Code", spec.hsnCode],
              ["Gross Weight (Approx.)", `${spec.grossWeightGrams} g`],
              ["Less Stone / Meenakari Wt", `${spec.lessStoneGrams} g`],
              ["Net Metal Weight (Approx.)", `${spec.netWeightGrams} g`],
              ["Occasion", occasion],
              ["Certification", "BIS Hallmarked with HUID Assurance"],
              ["Origin", "Handcrafted by Shri Swami Jewellers (Est. 1966)"],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-2 gap-4 py-2.5">
                <dt className="text-[#7a5b4e]">{label}</dt>
                <dd className="text-right font-semibold text-[#241B19]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl border border-[#e5d4ba] bg-[#fbf6ee] p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">Craftsmanship & Story</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#590f1e]">The Art Behind This Piece</h2>
            <p className="mt-3 text-sm leading-7 text-[#58443b]">{craftStory}</p>
          </div>
          <div className="border-t border-[#e5d4ba] pt-4">
            <h3 className="font-serif text-lg font-semibold text-[#590f1e]">Jewellery Care & Gifting</h3>
            <p className="mt-1.5 text-sm leading-6 text-[#6e5245]">{careNote}</p>
          </div>
          <div className="rounded-lg bg-white p-4 text-xs text-[#6e5245] ring-1 ring-[#e5d4ba]">
            <strong className="text-[#590f1e]">Need a Custom Weight or Design?</strong> Share your budget or reference photo — our karigars across Delhi NCR, Chhapra, and Siwan can craft this design in your preferred purity (18K/22K) and size.
          </div>
        </section>
      </div>

      {/* Customer Reviews & Ratings */}
      <ProductReviews productId={item.id} productTitle={item.title} />

      {/* Fullscreen Zoom Lightbox */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            aria-label="Close zoom"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev + 1) % slides.length);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <div className="relative h-[78vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <Image src={activeSlide.src} alt={activeSlide.alt} fill unoptimized className="object-contain" />
          </div>
          <p className="mt-3 text-sm font-medium text-[#f7dca8]">
            {item.title} — {activeSlide.label} ({activeIdx + 1}/{slides.length})
          </p>
        </div>
      )}

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#e0cbb0] bg-[#fffdf9]/95 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur-sm lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-[#7a5b4e]">{item.title}</p>
          <p className="font-serif text-lg font-bold text-[#590f1e]">{formatINR(liveTotal)}</p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(item.id, 1)}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md bg-[#650D1B] px-4 text-xs font-semibold text-white hover:bg-[#4d0914]"
        >
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </button>
      </div>
    </div>
  );
}
