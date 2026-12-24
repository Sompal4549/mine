import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import collectionsData from "@/data/collections.json";
import { OrnamentalDivider } from "@/components/common/Ornaments";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Curated Jewellery Collections",
  description:
    "Explore curated collections: Heritage Bridal, Rare & Regional Traditions, Hand-forged Kadas, and Bespoke Gemstone Rings.",
  path: "/collections",
  imageAlt: "Curated heritage bridal and traditional gold jewellery collections",
  keywords: [
    "heritage bridal jewellery",
    "traditional gold collections",
    "antique kadas",
    "gemstone rings Delhi",
  ],
});

export default function CollectionsPage() {
  return (
    <div className="space-y-6 sm:space-y-8 pb-8">
      {/* Hero */}
      <section className="relative w-full h-[90vh] max-h-[600px] min-h-[1px] bg-[#fafaf9] border-b border-[#e7e5e4] overflow-hidden flex items-center">
        <div className="absolute inset-0 w-full h-full">
          <Image
            src={collectionsData.hero.necklaceImage}
            alt="Collections Showcase"
            fill
            priority
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#fafaf9] via-[#fafaf9]/95 sm:via-[#fafaf9]/60 lg:via-transparent to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 lg:py-10">
          <div className="max-w-xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>{collectionsData.hero.sectionSubtitle}</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#4A101B] leading-[1.15] tracking-tight">
              {collectionsData.hero.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-black leading-relaxed max-w-md font-normal">
              {collectionsData.hero.description}
            </p>
            <OrnamentalDivider className="justify-start my-4" />
          </div>
        </div>
      </section>

      {/* Collections Grid */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {collectionsData.collections.map((col) => (
            <div
              key={col.id}
              className="bg-[#ffffff] rounded-3xl border-2 border-[#C18A32]/40 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/10">
                <Image
                  src={col.image}
                  alt={col.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 bg-[#650D1B] text-[#ffffff] text-xs font-serif font-bold px-3 py-1 rounded-full shadow border border-[#C18A32]/50">
                  {col.tag}
                </span>
                <span className="absolute bottom-4 right-4 bg-black/75 text-white text-xs px-2.5 py-1 rounded-md">
                  {col.itemsCount}
                </span>
              </div>

              <div className="px-4 py-6 sm:py-8 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-serif text-xl font-bold text-[#650D1B]">
                    {col.name}
                  </h3>
                  <p className="font-serif text-sm italic text-[#C18A32] font-semibold">
                    {col.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm text-[#65564E] leading-relaxed pt-1">
                    {col.description}
                  </p>
                </div>

                <div className="pt-2 space-y-2">
                  <Link
                    href={`/gallery?cat=${col.id}`}
                    className="inline-flex items-center gap-2 w-full justify-center text-xs sm:text-sm font-bold text-[#650D1B] hover:text-[#4A101B] group-hover:gap-2.5 transition-all border border-[#C18A32]/40 px-4 py-2 rounded-full"
                  >
                    <span>View Collection Pieces</span>
                    <ArrowRight className="w-4 h-4 text-[#C18A32]" />
                  </Link>
                  <a
                    href={`https://wa.me/918595355297?text=${encodeURIComponent(
                      `Hello Shri Swami Jewellers, I am interested in the ${col.name} collection.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 w-full justify-center bg-[#ffffff] hover:bg-[#f4f4f5] text-[#4A101B] border border-[#4A101B]/80 text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition-all"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Discuss on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
