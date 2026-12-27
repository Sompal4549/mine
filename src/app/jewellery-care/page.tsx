import Link from "next/link";
import React from "react";
import EditorialHero from "@/components/common/EditorialHero";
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
      <EditorialHero image={careData.hero.necklaceImage} eyebrow={careData.hero.sectionSubtitle} title={careData.hero.title} description={careData.hero.description} />

      <div className="mx-auto max-w-[1440px] divide-y divide-[#e4d4bf] px-3 sm:px-8 xl:px-14">
        {careData.sections.map((section, i) => (
          <section key={section.title} className="grid gap-6 py-10 md:grid-cols-[2fr_3fr] md:gap-12">
            <div>
              <span className="text-sm font-semibold tracking-widest text-[#855725]">0{i + 1}</span>
              <h2 className="my-3 font-serif text-3xl font-semibold text-[#590f1e]">{section.title}</h2>
              <p className="text-sm leading-6 text-[#694c3b]">{section.subtitle}</p>
            </div>
            <ul className="space-y-5">
              {section.tips.map(tip => (
                <li key={tip} className="flex gap-3 text-[15px] leading-7">
                  <CheckCircle2 size={18} className="mt-1 shrink-0 text-[#986530]" />{tip}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="text-center"><Link href="/services/jewellery-repair" className="inline-block bg-[#590f1e] px-6 py-4 text-sm text-white">Discuss a repair</Link></div>
    </div>
  );
}
