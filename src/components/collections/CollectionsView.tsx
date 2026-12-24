"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Calculator,
  Diamond,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";

export interface CollectionItem {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  tag: string;
  itemsCount: string;
  cta?: string;
  href?: string;
  filterGroup?: "bridal" | "regional" | "daily" | "custom";
}

interface CollectionsViewProps {
  hero: {
    sectionSubtitle: string;
    title: string;
    description: string;
    necklaceImage: string;
  };
  collections: CollectionItem[];
}

const FILTER_TABS = [
  { id: "all", label: "All Collections" },
  { id: "bridal", label: "Bridal & Heritage" },
  { id: "regional", label: "Rare & Regional" },
  { id: "daily", label: "Gold & Silver Essentials" },
  { id: "custom", label: "Custom Creations" },
] as const;

type FilterTabId = (typeof FILTER_TABS)[number]["id"];

function inferFilterGroup(col: CollectionItem): FilterTabId {
  if (col.filterGroup) return col.filterGroup;
  const id = col.id.toLowerCase();
  if (id.includes("bridal") || id.includes("traditional")) return "bridal";
  if (id.includes("regional") || id.includes("rare")) return "regional";
  if (id.includes("custom")) return "custom";
  return "daily";
}

export default function CollectionsView({ hero, collections }: CollectionsViewProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTabId>("all");

  const filteredCollections = collections.filter((col) => {
    if (activeFilter === "all") return true;
    return inferFilterGroup(col) === activeFilter;
  });

  const featuredCollections = filteredCollections.slice(0, 2);
  const gridCollections = filteredCollections.slice(2);

  return (
    <div className="w-full bg-white text-[#544038]">
      {/* 1. EDITORIAL LUXURY HERO (Matches Home & About) */}
      <section className="relative bg-[#fcf1df] lg:flex lg:min-h-[34vw] lg:items-center">
        <div className="relative aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={hero.necklaceImage}
            alt="Shri Swami Jewellers Curated Collections"
            fill
            priority
            unoptimized
            className="object-cover object-right brightness-[1.04] contrast-[1.06] saturate-[1.1]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fcf1df] via-[#fcf1df]/30 to-transparent lg:bg-gradient-to-r lg:from-[#fcf1df] lg:via-[#fcf1df]/85 lg:to-transparent lg:w-[56%]" />
        </div>

        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-10 pt-6 text-center lg:px-[6%] lg:py-16 lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            {hero.sectionSubtitle} &middot; 1966
          </p>
          <h1 className="mx-auto mt-4 max-w-xl text-balance font-serif text-[2.5rem] font-semibold leading-[1.05] text-[#590f1e] lg:mx-0 lg:max-w-[46%] lg:text-[clamp(2.9rem,4.3vw,4.6rem)]">
            {hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-7 text-[#58443b] lg:mx-0">
            {hero.description}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            <a
              href="#collections-showcase"
              className="inline-flex min-h-12 items-center gap-3 bg-[#590f1e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
            >
              Explore Collections <ArrowDown size={16} />
            </a>
            <a
              href="https://wa.me/918595355297?text=Hello%20Shri%20Swami%20Jewellers,%20I%20would%20like%20to%20explore%20your%20jewellery%20collections."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
            >
              <MessageCircle size={16} /> WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* 2. TRUST & SHOPPING UTILITY BAR (Matches Home) */}
      <nav
        aria-label="Collection assurances"
        className="border-b border-[#e9dcc8] bg-[#fbf5ea]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 py-2 md:grid-cols-4 md:py-4">
          {[
            { icon: BadgeCheck, label: "100% BIS Hallmarked", href: "/jewellery-guide/gold-hallmark-guide" },
            { icon: Calculator, label: "Price Calculators", href: "/calculators" },
            { icon: Sparkles, label: "Custom From Photo", href: "/services/custom-jewellery-design" },
            { icon: MapPin, label: "Delhi · Chhapra · Siwan", href: "/contact" },
          ].map(({ icon: Icon, label, href }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 items-center justify-center gap-2 border-[#dfcfb7] text-xs font-semibold text-[#620e21] even:border-l hover:underline md:border-l md:text-sm md:first:border-0"
            >
              <Icon size={18} strokeWidth={1.5} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* 3. FILTERABLE SIGNATURE COLLECTIONS */}
      <section
        id="collections-showcase"
        className="scroll-mt-20 bg-white px-5 py-14 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          {/* Section Header + Minimal Underlined Filter Tabs */}
          <div className="flex flex-col gap-6 border-b border-[#e9dcc8] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
                Curated Craftsmanship
              </p>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">
                Signature Collections
              </h2>
            </div>

            <div
              className="flex flex-wrap gap-x-6 gap-y-2"
              role="tablist"
              aria-label="Filter collections"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`border-b-2 pb-2 text-xs font-semibold uppercase tracking-[.14em] transition-colors sm:text-sm ${
                      isActive
                        ? "border-[#590f1e] text-[#590f1e]"
                        : "border-transparent text-[#855725]/70 hover:text-[#590f1e]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Alternating Feature Rows (Top 2 in current filter) */}
          {featuredCollections.length > 0 && (
            <div className="mt-12 space-y-14 lg:space-y-20">
              {featuredCollections.map((col, idx) => {
                const isReversed = idx % 2 === 1;
                const targetHref = col.href || `/gallery?cat=${col.id}`;
                return (
                  <article
                    key={col.id}
                    className="grid items-center gap-8 md:grid-cols-12 lg:gap-14"
                  >
                    <div
                      className={`group overflow-hidden bg-[#f8f1e6] md:col-span-7 ${
                        isReversed ? "md:order-2" : ""
                      }`}
                    >
                      <Link href={targetHref} className="relative block aspect-[16/10] w-full overflow-hidden">
                        <Image
                          src={col.image}
                          alt={col.name}
                          fill
                          unoptimized
                          className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.1] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                        />
                      </Link>
                    </div>

                    <div
                      className={`md:col-span-5 ${
                        isReversed ? "md:order-1" : ""
                      }`}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
                        {col.tag} &middot; {col.itemsCount}
                      </p>
                      <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#590f1e] lg:text-4xl">
                        {col.name}
                      </h3>
                      <p className="mt-2 font-serif text-lg italic text-[#795027]">
                        {col.subtitle}
                      </p>
                      <p className="mt-4 text-[15px] leading-7 text-[#58443b]">
                        {col.description}
                      </p>
                      <div className="mt-7 flex flex-wrap items-center gap-6">
                        <Link
                          href={targetHref}
                          className="inline-flex items-center gap-3 bg-[#590f1e] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
                        >
                          <span>{col.cta || "Explore Collection"}</span>
                          <ArrowRight size={16} />
                        </Link>
                        <a
                          href={`https://wa.me/918595355297?text=${encodeURIComponent(
                            `Hello Shri Swami Jewellers, I am interested in ${col.name}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
                        >
                          <MessageCircle size={15} />
                          <span>Enquire</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Clean 3-Column Editorial Grid (Remaining Collections) */}
          {gridCollections.length > 0 && (
            <div className="mt-16 border-t border-[#e9dcc8] pt-14">
              <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {gridCollections.map((col) => {
                  const targetHref = col.href || `/gallery?cat=${col.id}`;
                  return (
                    <article key={col.id} className="group flex flex-col justify-between">
                      <div>
                        <Link
                          href={targetHref}
                          className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f8f1e6]"
                        >
                          <Image
                            src={col.image}
                            alt={col.name}
                            fill
                            unoptimized
                            className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.1] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                          />
                        </Link>
                        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[#855725]">
                          {col.tag} &middot; {col.itemsCount}
                        </p>
                        <h3 className="mt-2 font-serif text-2xl font-semibold text-[#590f1e]">
                          <Link href={targetHref} className="hover:underline">
                            {col.name}
                          </Link>
                        </h3>
                        <p className="mt-1 font-serif text-base italic text-[#795027]">
                          {col.subtitle}
                        </p>
                        <p className="mt-3 text-sm leading-6 text-[#58443b]">
                          {col.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#e9dcc8] pt-4">
                        <Link
                          href={targetHref}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#590f1e] hover:underline"
                        >
                          <span>{col.cta || "View Pieces"}</span>
                          <ArrowRight size={15} />
                        </Link>
                        <a
                          href={`https://wa.me/918595355297?text=${encodeURIComponent(
                            `Hello Shri Swami Jewellers, please share designs for ${col.name}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#855725] hover:text-[#590f1e]"
                        >
                          <MessageCircle size={14} />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. ROYAL BURGUNDY BESPOKE & BUDGET BAND (Matches About Timeline Band) */}
      <section className="bg-[#460b18] px-6 py-14 text-white lg:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">
            Aapki Pasand &middot; Hamari Karigari
          </p>
          <h2 className="mt-4 text-balance text-center font-serif text-4xl font-medium lg:text-5xl">
            Every Collection, Tailored to Your Weight &amp; Budget
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "24K, 22K, 20K & 18K Options",
                desc: "Chahe heavy bridal set chahiye ya daily-wear lightweight chain, hum har design aapke pasandida karat aur weight mein banate hain.",
              },
              {
                title: "Photo Se Custom Design",
                desc: "Kisi bhi collection piece mein badlav karwana ho ya apni family design banwani ho — sirf photo bhejein, baaki hum par chhod dein.",
              },
              {
                title: "100% Transparent Billing",
                desc: "Har piece BIS Hallmarked (HUID) hota hai, aur net gold weight, making charges aur 3% GST pehle hi saaf bataya jata hai.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="border-t border-[#bc9059] pt-6 text-center md:px-4"
              >
                <Diamond className="mx-auto mb-3 text-[#f5d69e]" size={24} strokeWidth={1.35} />
                <h3 className="font-serif text-2xl text-[#f5d69e]">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#f6e4db]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/calculators"
              className="inline-flex items-center gap-3 bg-[#f5d69e] px-6 py-4 text-sm font-semibold text-[#440918] transition-colors hover:bg-white"
            >
              <Calculator size={17} />
              <span>Estimate Price &amp; Weight</span>
            </Link>
            <Link
              href="/services/custom-jewellery-design"
              className="inline-flex items-center gap-3 border border-[#f5d69e] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <span>Custom Design Process</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SPLIT STORE & APPOINTMENT CTA (Matches About Vision Band) */}
      <section className="grid items-center bg-[#f9f2e7] md:grid-cols-2">
        <div className="relative aspect-[3/2] md:h-full md:aspect-auto">
          <Image
            src="/images/home/temple.webp"
            unoptimized
            fill
            alt="Traditional handcrafted Indian gold jewellery"
            className="object-cover"
          />
        </div>
        <div className="max-w-2xl px-6 py-12 lg:p-20">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            Delhi NCR &middot; Chhapra &middot; Siwan
          </p>
          <h2 className="my-5 font-serif text-4xl font-semibold leading-tight text-[#590f1e] lg:text-5xl">
            Visit Our Store or Discuss Designs on WhatsApp
          </h2>
          <p className="text-[15px] leading-7 text-[#544038]">
            Shadi ki kharidari ho, purane gahne ki remodeling ho, ya roz pehne ke liye lightweight silver payal aur gold nose pin — hamari team aapko har piece ke saath sahi salah degi.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-[#590f1e] px-6 py-4 text-sm font-semibold text-white hover:bg-[#780e26]"
            >
              <span>Book Store Visit</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
            >
              <span>View Full Photo Gallery</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
