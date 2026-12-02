import React from "react";
import Link from "next/link";
import {
  Award,
  Store,
  ShieldCheck,
  Gem,
  IndianRupee,
  Hammer,
  Repeat,
  RefreshCw,
  Wrench,
  Lock,
  FileText,
  HelpCircle,
  MapPin,
  Users,
  ArrowRight,
} from "lucide-react";
import trustData from "@/data/trust-centre.json";
import { OrnamentalDivider } from "@/components/common/Ornaments";
import SectionHeading from "@/components/common/SectionHeading";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Trust Centre — Heritage, Policies & Transparency",
  description:
    "Shri Swami Jewellers Trust Centre: our heritage since 1966, gold purity & hallmark awareness, transparent pricing, making charges, exchange, buyback, repair, privacy and terms — clearly explained.",
  path: "/trust-centre",
  imageAlt: "Shri Swami Jewellers Trust Centre - transparency and heritage since 1966",
  keywords: [
    "jeweller trust centre",
    "gold jewellery exchange policy",
    "gold buyback policy jeweller",
    "transparent gold pricing India",
    "jewellery making charges policy",
  ],
});

const ICONS: Record<string, React.ReactNode> = {
  award: <Award className="w-5 h-5" />,
  store: <Store className="w-5 h-5" />,
  shield: <ShieldCheck className="w-5 h-5" />,
  gem: <Gem className="w-5 h-5" />,
  rupee: <IndianRupee className="w-5 h-5" />,
  hammer: <Hammer className="w-5 h-5" />,
  repeat: <Repeat className="w-5 h-5" />,
  refresh: <RefreshCw className="w-5 h-5" />,
  wrench: <Wrench className="w-5 h-5" />,
  lock: <Lock className="w-5 h-5" />,
  file: <FileText className="w-5 h-5" />,
  help: <HelpCircle className="w-5 h-5" />,
  map: <MapPin className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
};

export default function TrustCentrePage() {
  return (
    <div className="space-y-6 sm:space-y-8 pb-8">
      {/* Hero */}
      <section className="relative w-full pt-5 sm:pt-7 pb-6 sm:pb-8 px-4 sm:px-8 bg-gradient-to-b from-[#ffffff] via-[#fafaf9] to-[#fafaf9] border-b border-[#e7e5e4]/40">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>{trustData.hero.sectionSubtitle}</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#650D1B] leading-tight">
              {trustData.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-black leading-relaxed max-w-2xl">
              {trustData.hero.description}
            </p>
            <OrnamentalDivider className="justify-start my-4" />

            {/* Trust badges */}
            <div className="flex flex-wrap gap-2 sm:gap-3 pt-1">
              {trustData.badges.map((badge) => (
                <span
                  key={badge.text}
                  className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#650D1B] bg-[#ffffff] border border-[#C18A32]/40 px-3 py-1.5 rounded-full"
                >
                  {ICONS[badge.icon]}
                  {badge.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* In-page navigation */}
      <section className="px-4 sm:px-8">
        <nav
          aria-label="Trust Centre sections"
          className="max-w-7xl mx-auto bg-[#ffffff] border border-[#C18A32]/30 rounded-2xl p-4 sm:p-5"
        >
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#C18A32] mb-3">
            On this page
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {trustData.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-xs sm:text-sm text-[#65564E] hover:text-[#650D1B] font-medium transition-colors"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* Sections */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
          {trustData.sections.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="scroll-mt-24 bg-[#ffffff] border border-[#C18A32]/30 rounded-2xl p-5 sm:p-7"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <span className="flex-shrink-0 w-10 h-10 rounded-full bg-[#650D1B] text-[#D8A84E] flex items-center justify-center">
                  {ICONS[section.icon]}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#650D1B]">
                    {section.title}
                  </h2>
                  <div className="mt-3 space-y-3">
                    {section.body.map((paragraph, pIndex) => (
                      <p
                        key={pIndex}
                        className="text-sm sm:text-[15px] text-[#241B19] leading-relaxed"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {section.links && section.links.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-4">
                      {section.links.map((link) => (
                        <Link
                          key={link.label}
                          href={link.href}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#650D1B] hover:text-[#4A101B] transition-colors"
                        >
                          <span>{link.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C18A32]" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto bg-[#4A101B] border-2 border-[#C18A32]/50 rounded-2xl p-6 sm:p-8 text-center">
          <SectionHeading
            title="Still Have a Question?"
            description="If anything here is unclear — about a policy, a piece you own, or a purchase you are considering — talk to us directly. We would rather over-explain than leave you guessing."
            className="mb-5"
            titleClassName="!text-[#D8A84E]"
          />
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#C18A32] hover:bg-[#D8A84E] text-[#241B19] text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              Contact Us
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/faqs"
              className="inline-flex items-center gap-2 border border-[#D8A84E]/60 text-[#ffffff] text-sm font-bold px-6 py-3 rounded-full hover:bg-[#650D1B] transition-colors"
            >
              View FAQs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
