import TrustTopics from "@/components/common/TrustTopics";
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
    <div className="w-full bg-[#FAF4E8] text-[#241B19] space-y-8 pb-12">
      {/* Editorial Hero */}
      <section className="relative w-full pt-8 sm:pt-10 pb-7 sm:pb-9 bg-[#fcf1df] border-b border-[#e9dcc8]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14">
          <div className="max-w-3xl space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
              {trustData.hero.sectionSubtitle} &middot; 1966
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#590f1e] leading-[1.06]">
              {trustData.hero.title}
            </h1>
            <p className="text-[15px] text-[#58443b] leading-7 max-w-2xl">
              {trustData.hero.description}
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-2 sm:gap-3 pt-2">
              {trustData.badges.map((badge) => (
                <span
                  key={badge.text}
                  className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#590f1e] bg-white/85 border border-[#e9dcc8] px-3.5 py-1.5"
                >
                  {ICONS[badge.icon]}
                  {badge.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TrustTopics>
        {trustData.sections.map(section => (
          <details key={section.id} id={section.id} className="group scroll-mt-40">
            <summary className="flex cursor-pointer items-center gap-3 py-4 font-serif text-lg font-bold text-[#590f1e]">
              <span className="shrink-0">{ICONS[section.icon]}</span>
              {section.title}
              <span className="ml-auto text-2xl group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <div className="pb-6 space-y-3 leading-7 text-[#57423b] sm:pl-9">
              {section.body.map(p => <p key={p}>{p}</p>)}
              {section.links?.map(link => <Link className="flex gap-2 items-center font-semibold text-[#650d1b] underline" key={link.href} href={link.href}>{link.label}<ArrowRight size={16}/></Link>)}
            </div>
          </details>
        ))}
      </TrustTopics>

      {/* Bottom CTA */}
      <section className="px-3 sm:px-8 xl:px-14">
        <div className="max-w-[1440px] mx-auto bg-gradient-to-r from-[#4A101B] via-[#650D1B] to-[#4A101B] border-2 border-[#C18A32]/50 rounded-3xl p-6 sm:p-8 text-center shadow-lg">
          <SectionHeading
            title="Still Have a Question?"
            description="If anything here is unclear — about a policy, a piece you own, or a purchase you are considering — talk to us directly. We would rather over-explain than leave you guessing."
            className="mb-5"
            titleClassName="!text-[#D8A84E]"
          />
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              Contact Us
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
