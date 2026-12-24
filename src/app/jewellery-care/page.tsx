import React from "react";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import careData from "@/data/jewellery-care.json";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Jewellery Care Guide",
  description:
    "Expert goldsmith tips on storing, cleaning and preserving traditional Indian gold, Kundan, Polki, diamonds and precious gemstones.",
  path: "/jewellery-care",
  imageAlt: "How to care for traditional gold and gemstone jewellery",
  keywords: [
    "jewellery care tips",
    "how to clean gold jewellery",
    "store Kundan polki jewellery",
    "gold jewellery maintenance",
  ],
});

export default function JewelleryCarePage() {
  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Luxury Hero */}
      <section className="relative bg-[#fcf1df] lg:flex lg:min-h-[30vw] lg:items-center">
        <div className="relative aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={careData.hero.necklaceImage}
            alt="Jewellery Care Guide"
            fill
            priority
            unoptimized
            className="object-cover object-right brightness-[1.04] contrast-[1.05] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fcf1df] via-[#fcf1df]/30 to-transparent lg:bg-gradient-to-r lg:from-[#fcf1df] lg:via-[#fcf1df]/85 lg:to-transparent lg:w-[56%]" />
        </div>

        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-10 pt-6 text-center lg:px-[6%] lg:py-14 lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            {careData.hero.sectionSubtitle} &middot; 1966
          </p>
          <h1 className="mx-auto mt-3 max-w-xl text-balance font-serif text-[2.4rem] font-semibold leading-[1.06] text-[#590f1e] lg:mx-0 lg:max-w-[46%] lg:text-[clamp(2.8rem,4.1vw,4.4rem)]">
            {careData.hero.title}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-[#58443b] lg:mx-0">
            {careData.hero.description}
          </p>
        </div>
      </section>

      {/* Sections */}
      <section className="px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-5">
          {careData.sections.map((sec, idx) => (
            <div
              key={sec.title}
              className="bg-[#ffffff] rounded-3xl border-2 border-[#C18A32]/35 p-4 sm:p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#fafaf9] border border-[#C18A32] flex items-center justify-center text-[#650D1B] font-serif font-bold text-lg">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#650D1B]">
                    {sec.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#C18A32] font-semibold italic">
                    {sec.subtitle}
                  </p>
                </div>
              </div>

              <ul className="space-y-3 pt-2 text-xs sm:text-sm text-[#65564E] leading-relaxed">
                {sec.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#C18A32] flex-shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
