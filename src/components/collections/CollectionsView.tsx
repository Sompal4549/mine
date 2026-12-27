"use client";

import React, { useState } from "react";
import Image from "next/image";
import EditorialHero from "@/components/common/EditorialHero";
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
  if (
    id.includes("regional") ||
    id.includes("rare") ||
    id.includes("temple") ||
    id.includes("kundan") ||
    id.includes("polki")
  ) return "regional";
  if (id.includes("custom")) return "custom";
  return "daily";
}

function collectionRoute(col: CollectionItem) {
  const category = col.href?.match(/[?&]cat=([^&]+)/)?.[1];
  if (!category) return col.href || `/collections/women/${col.id}`;

  const audience = col.id.includes("mens")
    ? "men"
    : col.id.includes("kids")
      ? "children"
      : "women";

  return `/collections/${audience}/${category}`;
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
      <EditorialHero
        image={hero.necklaceImage}
        eyebrow={hero.sectionSubtitle}
        title={hero.title}
        description={hero.description}
      >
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
      </EditorialHero>

      {/* 2. TRUST & SHOPPING UTILITY BAR (Matches Home) */}
      <nav
        aria-label="Collection assurances"
        className="border-b border-[#e9dcc8] bg-[#fbf5ea]"
      >
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 grid-cols-2 py-2 md:grid-cols-4 md:py-4">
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
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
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
                const targetHref = collectionRoute(col);
                return (
                  <article
                    key={col.id}
                    className="grid items-center gap-8 md:grid-cols-12 lg:gap-14"
                  >
                    <div
                      className={`group overflow-hidden bg-[#2a0610] md:col-span-7 ${
                        isReversed ? "md:order-2" : ""
                      }`}
                    >
                      <Link href={targetHref} className="relative block aspect-[4/3] w-full overflow-hidden">
                        <Image
                          src={col.image}
                          alt={col.name}
                          fill
                          unoptimized
                          className="object-contain p-2 brightness-[1.03] contrast-[1.04] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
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
                  const targetHref = collectionRoute(col);
                  return (
                    <article key={col.id} className="group flex flex-col justify-between">
                      <div>
                        <Link
                          href={targetHref}
                          className="relative block aspect-[4/3] w-full overflow-hidden bg-[#2a0610]"
                        >
                          <Image
                            src={col.image}
                            alt={col.name}
                            fill
                            unoptimized
                            className="object-contain p-2 brightness-[1.03] contrast-[1.04] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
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
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">
            Your Choice &middot; Our Craftsmanship
          </p>
          <h2 className="mt-4 text-balance text-center font-serif text-4xl font-medium lg:text-5xl">
            Every Collection, Tailored to Your Weight &amp; Budget
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "24K, 22K, 20K & 18K Options",
                desc: "Whether you need a heavy bridal set or a lightweight daily-wear chain, we make each design in your preferred karat and weight.",
              },
              {
                title: "Photo Se Custom Design",
                desc: "Want to customise a collection piece or recreate a family design? Share a photo and we will guide you through the next steps.",
              },
              {
                title: "100% Transparent Billing",
                desc: "Where applicable, BIS hallmarking, net gold weight, making charges and GST details are explained clearly before confirmation.",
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
            src="https://res.cloudinary.com/fjs7srkz/image/upload/v1798378515/shri-swami-jewellers/gallery/real-rani-haar.webp"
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
            Whether you are shopping for a wedding, remodelling old jewellery or choosing a lightweight silver anklet or gold nose pin for daily wear, our team will guide you with care.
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
