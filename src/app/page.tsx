import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Diamond, House, MapPin, MessageCircle, PencilRuler, Users, Wrench } from "lucide-react";
import homeData from "@/data/home.json";
import PremiumCollections from "@/components/home/PremiumCollections";
import PremiumServices from "@/components/home/PremiumServices";
import ExploreByNeed from "@/components/home/ExploreByNeed";
import HomeHeroSlider from "@/components/home/HomeHeroSlider";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Your Choice, Our Craftsmanship | Shri Swami Jewellers",
    description:
      "Doorstep jewellery repair, custom jewellery design and trusted partner support across Delhi NCR, Chhapra and Siwan, backed by 60 years of family craftsmanship.",
    path: "/",
    imageAlt: "Shri Swami Jewellers - heritage gold necklace and custom jewellery",
    keywords: [
      "doorstep jewellery repair Delhi",
      "jewellery repair Bihar",
      "custom jewellery design",
      "traditional Indian gold jewellery",
      "doorstep jewellery repair",
      "jewellery Chhapra Siwan",
    ],
  }),
  title: {
    absolute: "Shri Swami Jewellers | Your Choice, Our Craftsmanship",
  },
};

const doorstepServiceSchema = serviceJsonLd({
  name: "Doorstep Jewellery Repair",
  description: "Area-based doorstep jewellery repair assessment and eligible minor repairs across Delhi NCR, Chhapra and Siwan.",
  serviceType: "Doorstep jewellery repair",
  path: "/doorstep-service",
});

export default function HomePage() {
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: "/" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(doorstepServiceSchema) }}
      />
      <div className="w-full text-[#241B19] bg-[#fafaf9]">
      <HomeHeroSlider slides={homeData.hero.slides} />

      <nav aria-label="Jewellery shopping help" className="border-b border-[#e9dcc8] bg-[#fbf5ea]">
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 grid-cols-2 py-2 md:grid-cols-4 md:py-4">
          {[
            { icon: Wrench, label: "Eligible Doorstep Repair", href: "/doorstep-service" },
            { icon: Diamond, label: "Custom Design", href: "/services/custom-jewellery-design" },
            { icon: Users, label: "Find a Partner", href: "/partners" },
            { icon: MapPin, label: "Visit / Contact", href: "/contact" },
          ].map(({ icon: Icon, label, href }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center justify-center gap-2 text-xs font-semibold text-[#620e21] even:border-l border-[#dfcfb7] hover:underline md:border-l md:text-sm md:first:border-0">
              <Icon size={20} strokeWidth={1.5} />{label}
            </Link>
          ))}
        </div>
      </nav>

      <PremiumCollections />
      <ExploreByNeed />
      <PremiumServices />

      <section className="bg-[#f8f1e6] py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 items-center gap-10 md:grid-cols-2 lg:gap-16">
          <div className="relative mb-6">
            <Image src={homeData.heritage.villageSketch} width={760} height={505} alt="Shitalpur, Bihar" className="w-full" unoptimized />
            <Image src={homeData.heritage.grandfatherImage} alt={homeData.heritage.grandfatherAlt} width={228} height={166} unoptimized className="absolute -bottom-7 right-4 w-28 -rotate-3 border-4 border-white shadow-lg" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#815623]">Shitalpur, Bihar &middot; 1966</p>
            <h2 className="my-5 font-serif text-4xl font-semibold leading-tight text-[#590f1e] lg:text-5xl">{homeData.heritage.title}</h2>
            <p className="text-[15px] leading-7 text-[#58443b]">{homeData.heritage.description}</p>
            <Link href="/about" className="mt-6 inline-flex items-center gap-3 border-b border-current pb-1 text-sm font-semibold text-[#690d20]">Our Family Story <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 text-center text-[#590f1e] lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <h2 className="font-serif text-4xl font-semibold lg:text-5xl">{homeData.whyChoose.title}</h2>
        <div className="mt-10 grid grid-cols-2 gap-y-8 md:grid-cols-4">
          {[
            { icon: Diamond, title: "Three Generations", href: "/about" },
            { icon: BadgeCheck, title: "Purity & Hallmarking", href: "/trust-centre" },
            { icon: PencilRuler, title: "Personalised Designs", href: "/services/custom-jewellery-design" },
            { icon: House, title: "Doorstep Repair", href: "/services/jewellery-repair" },
          ].map(({ icon: Icon, title, href }) => (
            <Link href={href} key={title} className="flex flex-col items-center gap-3 px-3 text-sm font-medium hover:underline">
              <Icon strokeWidth={1.25} size={32} className="text-[#956630]" />{title}
            </Link>
          ))}
        </div>
        </div>
      </section>

      <section className="bg-[#490b19] px-5 py-14 text-center text-white lg:py-20">
        <p className="text-xs uppercase tracking-[.18em] text-[#f1d49f]">Delhi NCR &middot; Chhapra &middot; Siwan</p>
        <h2 className="mx-auto my-6 max-w-3xl font-serif text-4xl leading-tight lg:text-5xl">{homeData.bottomCta.title}</h2>
        <div className="flex flex-wrap justify-center gap-4 text-sm font-semibold">
          <a href={homeData.bottomCta.primaryCta.href} className="inline-flex items-center gap-2 bg-[#f5d69e] px-5 py-4 text-[#490b19] hover:bg-white"><MessageCircle size={17} /> WhatsApp Us</a>
          <Link href="/contact" className="inline-flex items-center gap-2 border border-[#f5d69e] px-5 py-4 hover:bg-white/10"><MapPin size={17} />Contact Us</Link>
        </div>
      </section>
      </div>
    </>
  );
}
