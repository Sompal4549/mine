"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

interface HeroIntentSwitcherProps {
  title: string;
  description: string;
}

export default function HeroIntentSwitcher({ title, description }: HeroIntentSwitcherProps) {
  const [activeIntent, setActiveIntent] = useState<"custom" | "repair" | "bridal">("custom");

  const intentConfig = {
    custom: {
      label: "Custom Design",
      ctaLabel: "Start Your Custom Design",
      ctaHref: "/services/custom-jewellery-design",
      waText: "Hello Shri Swami Jewellers, I want to create a custom jewellery design.",
    },
    repair: {
      label: "Repair & Restoration",
      ctaLabel: "Request Repair Estimate",
      ctaHref: "/services/jewellery-repair",
      waText: "Hello Shri Swami Jewellers, I need jewellery repair/restoration assistance.",
    },
    bridal: {
      label: "Bridal & Heritage",
      ctaLabel: "Explore Bridal Collection",
      ctaHref: "/gallery?cat=bridal-jewellery",
      waText: "Hello Shri Swami Jewellers, I am looking for bridal jewellery designs.",
    },
  };

  const active = intentConfig[activeIntent];

  return (
    <div className="max-w-xl space-y-4 text-left">
      <div className="inline-flex items-center gap-2">
        <div className="relative flex items-center justify-center w-16 h-16 sm:w-18 sm:h-18">
          <svg className="w-full h-full text-[#C18A32]" viewBox="0 0 100 100" fill="none">
            <path d="M 32,80 C 18,65 18,35 32,20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 30,22 C 22,18 20,23 26,26" fill="currentColor" />
            <path d="M 26,33 C 18,31 17,38 23,39" fill="currentColor" />
            <path d="M 23,46 C 15,45 15,52 21,53" fill="currentColor" />
            <path d="M 24,60 C 17,61 19,68 25,67" fill="currentColor" />
            <path d="M 29,72 C 23,75 26,82 31,79" fill="currentColor" />
            <path d="M 68,80 C 82,65 82,35 68,20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 70,22 C 78,18 80,23 74,26" fill="currentColor" />
            <path d="M 74,33 C 82,31 83,38 77,39" fill="currentColor" />
            <path d="M 77,46 C 85,45 85,52 79,53" fill="currentColor" />
            <path d="M 76,60 C 83,61 81,68 75,67" fill="currentColor" />
            <path d="M 71,72 C 77,75 74,82 69,79" fill="currentColor" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl sm:text-2xl font-black text-[#650D1B] leading-none">60</span>
            <span className="text-[9px] sm:text-[10px] font-bold text-[#650D1B] leading-none tracking-tight">Years</span>
            <span className="text-[7.5px] sm:text-[8px] font-medium text-[#65564E] leading-none tracking-tight">of Trust</span>
          </div>
        </div>
      </div>

      <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#4A101B] leading-[1.15] tracking-tight">
        {title}
      </h1>

      <p className="text-sm sm:text-[15px] text-black leading-relaxed max-w-md font-normal">
        {description}
      </p>

      {/* Intent Switcher */}
      <div className="flex flex-wrap items-center gap-2 pt-3">
        {Object.entries(intentConfig).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => setActiveIntent(key as "custom" | "repair" | "bridal")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all border ${
              activeIntent === key
                ? "bg-[#650D1B] border-[#650D1B] text-[#ffffff] shadow-sm"
                : "bg-[#ffffff] border-[#e7e5e4] text-[#241B19] hover:bg-[#f4f4f5]"
            }`}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Primary CTA + WhatsApp CTA */}
      <div className="flex flex-wrap items-center gap-3 pt-3">
        <Link
          href={active.ctaHref}
          className="inline-flex items-center gap-2 bg-[#650D1B] hover:bg-[#4A101B] text-[#ffffff] text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-full shadow-sm hover:shadow transition-all group"
        >
          <span>{active.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </Link>

        <a
          href={`https://wa.me/918595355297?text=${encodeURIComponent(active.waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#ffffff] hover:bg-[#f4f4f5] text-[#4A101B] border border-[#4A101B]/80 text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-all"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
          <span>Chat on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
