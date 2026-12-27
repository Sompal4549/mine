import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import guideData from "@/data/jewellery-guide.json";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Jewellery Guide — Gold, Hallmark & Diamond Knowledge Centre",
  description:
    "Free jewellery knowledge centre: gold purity (24K, 22K, 18K, 14K), BIS hallmark and HUID verification, diamond 4Cs and certification — explained clearly for Indian jewellery buyers.",
  path: "/jewellery-guide",
  imageAlt: "Shri Swami Jewellers jewellery knowledge guide - gold purity, hallmarking and diamonds",
  keywords: [
    "gold purity guide India",
    "BIS hallmark guide",
    "diamond 4Cs guide",
    "jewellery buying guide",
    "gold karat explained",
  ],
});

export default function JewelleryGuidePage() {
  return (
    <div className="w-full bg-[#FAF4E8] text-[#241B19] space-y-8 pb-12">
      {/* Editorial Hero */}
      <section className="relative w-full pt-8 sm:pt-10 pb-7 sm:pb-9 bg-[#fcf1df] border-b border-[#e9dcc8]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14">
          <div className="max-w-3xl space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
              {guideData.hub.hero.sectionSubtitle} &middot; Knowledge Centre
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#590f1e] leading-[1.06]">
              {guideData.hub.hero.title}
            </h1>
            <p className="text-[15px] text-[#58443b] leading-7 max-w-2xl">
              {guideData.hub.hero.description}
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Buying guides" className="mx-auto grid max-w-[1440px] gap-7 px-3 sm:px-8 xl:px-14 py-6 md:grid-cols-3">
        {guideData.hub.categories.flatMap(category => category.articles.map(article => (
          <Link key={article.slug} href={article.href} className="group flex flex-col bg-white">
            <div className="relative aspect-[3/2]">
              <Image src={article.slug === "gold-purity-guide" ? "/images/about/kada-engraving.webp" : article.slug === "gold-hallmark-guide" ? "/images/services/ring-sizing.webp" : "/images/gallery/gal-gold-nosepin.jpg"} alt="" fill sizes="(min-width: 768px) 33vw, 95vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#805321]">{category.title}</p>
              <h2 className="my-4 font-serif text-3xl font-semibold text-[#590f1e]">{article.title}</h2>
              <p className="mb-6 text-[15px] leading-7">{article.description}</p>
              <span className="mt-auto inline-flex items-center gap-3 text-sm font-semibold text-[#590f1e] group-hover:underline">Read guide <ArrowRight size={16} /></span>
            </div>
          </Link>
        )))}
      </section>

      {/* Bottom CTA */}
      <section className="px-3 sm:px-8 xl:px-14">
        <div className="max-w-[1440px] mx-auto bg-gradient-to-r from-[#4A101B] via-[#650D1B] to-[#4A101B] border-2 border-[#C18A32]/50 rounded-3xl p-6 sm:p-8 text-center shadow-lg">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#D8A84E]">
            Learn Before You Buy
          </h2>
          <p className="text-sm text-[#F5EBDD]/85 max-w-2xl mx-auto mt-3 leading-relaxed">
            Read our guides, check any hallmark yourself, and ask us about anything that is still
            unclear — an informed buyer is our favourite kind of customer.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
            <Link
              href="/trust-centre"
              className="inline-flex items-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              Trust Centre
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/faqs"
              className="inline-flex items-center gap-2 border border-[#D8A84E]/60 text-[#FFF8ED] text-sm font-bold px-6 py-3 rounded-full hover:bg-[#4A101B] transition-colors"
            >
              View FAQs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
