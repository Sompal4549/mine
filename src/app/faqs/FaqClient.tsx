"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronDown, Search } from "lucide-react";
import faqsData from "@/data/faqs.json";

export default function FaqClient() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredFaqs = faqsData.faqs.filter((faq) => {
    const matchesCategory =
      selectedCategory === "All" || faq.category === selectedCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Luxury Hero */}
      <section className="relative bg-[#fcf1df] lg:flex lg:min-h-[30vw] lg:items-center">
        <div className="relative aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={faqsData.hero.necklaceImage}
            alt="Frequently Asked Questions"
            fill
            priority
            unoptimized
            className="object-cover object-right brightness-[1.04] contrast-[1.05] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fcf1df] via-[#fcf1df]/30 to-transparent lg:bg-gradient-to-r lg:from-[#fcf1df] lg:via-[#fcf1df]/85 lg:to-transparent lg:w-[56%]" />
        </div>

        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-10 pt-6 text-center lg:px-[6%] lg:py-14 lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            {faqsData.hero.sectionSubtitle} &middot; 1966
          </p>
          <h1 className="mx-auto mt-3 max-w-xl text-balance font-serif text-[2.4rem] font-semibold leading-[1.06] text-[#590f1e] lg:mx-0 lg:max-w-[46%] lg:text-[clamp(2.8rem,4.1vw,4.4rem)]">
            {faqsData.hero.title}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-[#58443b] lg:mx-0">
            {faqsData.hero.description}
          </p>
        </div>
      </section>

      {/* Filter and Search */}
      <section className="px-4 sm:px-8">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-5 h-5 text-[#C18A32] absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search questions by keyword (e.g. repair, hallmark, doorstep, custom)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-full border-2 border-[#C18A32]/40 bg-[#ffffff] text-sm text-[#241B19] focus:outline-none focus:border-[#650D1B] shadow-xs"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {faqsData.categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? "bg-[#650D1B] text-[#ffffff] shadow-sm font-semibold"
                    : "bg-[#ffffff] text-[#241B19] border border-[#C18A32]/35 hover:bg-[#f4f4f5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Accordion List */}
          <div className="space-y-3 pt-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className="bg-[#ffffff] rounded-2xl border-2 border-[#C18A32]/35 shadow-xs overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-5 text-left font-serif font-bold text-[#650D1B] text-base sm:text-lg hover:text-[#4A101B]"
                    >
                      <span className="pr-4">{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#C18A32] flex-shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-xs sm:text-sm text-[#65564E] leading-relaxed border-t border-[#e7e5e4]/60 pt-3">
                        <p>{faq.answer}</p>
                        <span className="inline-block mt-3 text-[11px] font-semibold text-[#C18A32] bg-[#f4f4f5] px-2.5 py-0.5 rounded-full">
                          Category: {faq.category}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-[#65564E]">
                <p>No questions matched your search query.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

