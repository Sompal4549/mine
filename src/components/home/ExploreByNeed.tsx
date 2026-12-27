import Link from "next/link";
import { ArrowRight, Gift, Heart, Sparkles, Users } from "lucide-react";

const groups = [
  { label: "Gifts for Her", text: "Thoughtful jewellery for every age, milestone and relationship.", href: "/collections/women/all", icon: Heart },
  { label: "Gifts for Him", text: "Classic rings, chains, kadas and personal keepsakes.", href: "/collections/men/all", icon: Users },
  { label: "For Girls", text: "Delicate, comfortable pieces for birthdays and celebrations.", href: "/collections/girls/all", icon: Sparkles },
  { label: "For Children", text: "Little heirlooms for naming ceremonies and family occasions.", href: "/collections/children/all", icon: Gift },
];

const occasions = [
  ["Bridal Jewellery", "/collections/women/bridal"],
  ["Anniversary Gifts", "/collections/women/pendants"],
  ["Birthday Gifts", "/collections/girls/all"],
  ["Festive Jewellery", "/collections/women/temple"],
  ["Daily Wear", "/collections/women/necklaces"],
  ["Workwear Essentials", "/collections/women/earrings"],
] as const;

export default function ExploreByNeed() {
  return (
    <section className="bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">Find the right starting point</p>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">Jewellery for Every Person and Occasion</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#58443b]">Browse by relationship, life stage or occasion. Every design can be discussed, customised and made to suit your requirement.</p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map(({ label, text, href, icon: Icon }) => (
            <Link key={label} href={href} className="group border border-[#eadbc5] bg-[#fbf5ea] p-5 transition-colors hover:border-[#b8863b] hover:bg-[#f7ead5]">
              <Icon className="text-[#855725]" size={25} strokeWidth={1.4} />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-[#590f1e]">{label}</h3>
              <p className="mt-2 text-sm leading-6 text-[#58443b]">{text}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#590f1e]">Explore <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>

        <div className="mt-10 border-t border-[#eadbc5] pt-7">
          <p className="text-center text-xs font-semibold uppercase tracking-[.18em] text-[#855725]">Shop by occasion</p>
          <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-3">
            {occasions.map(([label, href]) => <Link key={label} href={href} className="border-b border-[#c49a59] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]">{label}</Link>)}
          </div>
        </div>
      </div>
    </section>
  );
}
