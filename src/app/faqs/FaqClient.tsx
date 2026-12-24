"use client";

import React, { useState } from "react";
import EditorialHero from "@/components/common/EditorialHero";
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
      <EditorialHero image={faqsData.hero.necklaceImage} eyebrow={faqsData.hero.sectionSubtitle} title={faqsData.hero.title} description={faqsData.hero.description} />

      <section className="mx-auto max-w-4xl px-5 py-6">
        <label htmlFor="faq-search" className="font-serif text-3xl font-semibold text-[#590f1e]">Search questions</label>
        <div className="relative mt-4">
          <Search size={18} className="absolute left-4 top-4 text-[#805321]" />
          <input id="faq-search" type="search" value={searchQuery} placeholder="Try repair, hallmark or delivery"
            onChange={e => { setSearchQuery(e.target.value); setOpenIndex(null); }}
            className="w-full rounded-md border border-[#cbb495] py-3 pl-11 pr-4" />
        </div>
        <div role="group" aria-label="Filter by topic" className="my-5 flex flex-wrap gap-2">
          {faqsData.categories.map(category => (
            <button key={category} aria-pressed={selectedCategory === category}
              onClick={() => { setSelectedCategory(category); setOpenIndex(null); }}
              className="min-h-11 rounded-md border border-[#dfcdb9] px-3 text-sm aria-pressed:bg-[#590f1e] aria-pressed:text-white">
              {category}
            </button>
          ))}
        </div>
        <p role="status" className="mb-4 text-sm text-[#674936]">{filteredFaqs.length} questions</p>
        {!filteredFaqs.length && <button className="underline" onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}>Clear search and filters</button>}
        {filteredFaqs.map(({ question, answer }, i) => (
          <div key={question} className="border-t border-[#deceb6]">
            <h2>
              <button aria-expanded={openIndex === i} aria-controls={"answer-" + i}
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="flex w-full items-center justify-between gap-5 py-5 text-left font-serif text-2xl font-semibold text-[#590f1e]">
                {question}<ChevronDown size={19} className={openIndex === i ? "shrink-0 rotate-180" : "shrink-0"} />
              </button>
            </h2>
            <p id={"answer-" + i} hidden={openIndex !== i} className="pb-6 text-[15px] leading-7">{answer}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
