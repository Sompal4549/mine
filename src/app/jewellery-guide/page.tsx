import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import guideData from "@/data/jewellery-guide.json";
import { OrnamentalDivider } from "@/components/common/Ornaments";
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
      {/* Hero */}
      <section className="relative w-full pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-8 bg-gradient-to-b from-[#FFF8ED] via-[#FAF4E8] to-[#FAF4E8] border-b border-[#C18A32]/30">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>{guideData.hub.hero.sectionSubtitle}</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#4A101B] leading-tight">
              {guideData.hub.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-[#65564E] leading-relaxed max-w-2xl">
              {guideData.hub.hero.description}
            </p>
            <OrnamentalDivider className="justify-start my-3" />
          </div>
        </div>
      </section>

      {/* Categories & articles */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {guideData.hub.categories.map((category) => (
            <div key={category.id} className="space-y-4">
              <div className="border-b border-[#C18A32]/30 pb-3">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B]">
                  {category.title}
                </h2>
                <p className="text-sm text-[#65564E] mt-1">{category.description}</p>
              </div>

              {category.articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {category.articles.map((article) => (
                    <Link
                      key={article.slug}
                      href={article.href}
                      className="group bg-[#FFF8ED] border border-[#C18A32]/35 rounded-2xl p-5 sm:p-6 hover:border-[#C18A32] hover:shadow-lg transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#650D1B] text-[#D8A84E] flex items-center justify-center flex-shrink-0 shadow-xs">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#C18A32] group-hover:translate-x-1 transition-transform" />
                        </div>
                        <h3 className="font-serif text-lg font-bold text-[#4A101B] mt-4 group-hover:text-[#650D1B]">
                          {article.title}
                        </h3>
                        <p className="text-sm text-[#65564E] leading-relaxed mt-2">
                          {article.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#650D1B] mt-4 pt-3 border-t border-[#C18A32]/20">
                        <span>Read Guide</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C18A32]" />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#65564E] italic">
                  New articles in this section are being prepared.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto bg-gradient-to-r from-[#4A101B] via-[#650D1B] to-[#4A101B] border-2 border-[#C18A32]/50 rounded-3xl p-6 sm:p-8 text-center shadow-lg">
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
