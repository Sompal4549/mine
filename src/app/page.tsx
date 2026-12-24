import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, BadgeCheck, Calculator, Diamond, House, MapPin, MessageCircle, PencilRuler } from "lucide-react";
import homeData from "@/data/home.json";
import PremiumCollections from "@/components/home/PremiumCollections";
import PremiumServices from "@/components/home/PremiumServices";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Aapki Pasand, Hamari Karigari | Shri Swami Jewellers",
    description:
      "Personalised traditional, rare and custom jewellery designs with 60 years of family heritage. Urgent doorstep jewellery repair in Delhi NCR, Chhapra & Siwan. Founded by Shri Swamy Nath Sah in 1966.",
    path: "/",
    imageAlt: "Shri Swami Jewellers - heritage gold necklace and custom jewellery",
    keywords: [
      "gold jewellery Delhi",
      "custom jewellery design",
      "traditional Indian gold jewellery",
      "doorstep jewellery repair",
      "jewellery Chhapra Siwan",
    ],
  }),
  title: {
    absolute: "Shri Swami Jewellers | Aapki Pasand, Hamari Karigari",
  },
};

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
      <div className="w-full text-[#241B19] bg-[#fafaf9]">
      <section className="relative isolate overflow-hidden bg-[#300610] text-white md:flex md:min-h-[max(490px,40vw)] md:items-center">
        <div className="relative aspect-[6/5] md:absolute md:inset-0 md:aspect-auto">
          <Image src="/images/home/bridal-heritage.webp" alt="Bride in a crimson sari wearing layered gold necklaces and jhumkas" fill priority unoptimized className="object-cover object-[95%_center] md:object-[68%_center]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#300610] via-transparent md:bg-gradient-to-r md:from-[#300610]/70" />
        </div>
        <div className="relative mx-auto -mt-10 w-full max-w-[1600px] px-5 pb-10 text-center md:mt-0 md:px-[7%] md:py-14 md:text-left">
          <p className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[.24em] text-[#f2d29c] md:justify-start">
            <span className="h-px w-9 bg-current" />{homeData.hero.badge}
          </p>
          <h1 className="my-5 font-serif text-[clamp(2.65rem,5.6vw,6rem)] font-medium leading-[1.02]">
            Aapki Pasand,<br /><em className="text-[#f6d89e]">Hamari Karigari.</em>
          </h1>
          <p className="mx-auto max-w-sm text-sm leading-6 text-[#fff4e5] md:mx-0 md:max-w-[43%] lg:text-base lg:leading-7">
            Bridal sets se lekar roz pehne jaane wale gahnon tak, har design aapki pasand se shuru hota hai.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-5 md:justify-start">
            <Link href={homeData.hero.primaryCta.href} className="inline-flex min-h-12 items-center gap-4 bg-[#f5d69e] px-5 text-sm font-semibold text-[#440918] transition-colors hover:bg-white">
              {homeData.hero.primaryCta.label}<ArrowRight size={17} />
            </Link>
            <a href={homeData.hero.secondaryCta.href} className="inline-flex min-h-11 items-center gap-2 border-b border-[#efcc94] text-sm hover:text-[#efcc94]">
              <MessageCircle size={17} /> WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Jewellery shopping help" className="border-b border-[#e9dcc8] bg-[#fbf5ea]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 py-2 md:grid-cols-4 md:py-4">
          {[
            { icon: Activity, label: "Live Metal Rates", href: "/live-metal-rates" },
            { icon: Calculator, label: "Price Calculators", href: "/calculators" },
            { icon: BadgeCheck, label: "Hallmark Guide", href: "/jewellery-guide/gold-hallmark-guide" },
            { icon: MapPin, label: "Visit Our Store", href: "/contact" },
          ].map(({ icon: Icon, label, href }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center justify-center gap-2 text-xs font-semibold text-[#620e21] even:border-l border-[#dfcfb7] hover:underline md:border-l md:text-sm md:first:border-0">
              <Icon size={20} strokeWidth={1.5} />{label}
            </Link>
          ))}
        </div>
      </nav>

      <section className="bg-white px-4 py-12 text-center lg:py-16">
        <h2 className="font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">Explore by Category</h2>
        <div className="mx-auto mt-8 grid max-w-6xl grid-cols-3 gap-x-3 gap-y-6 md:grid-cols-6 md:gap-6">
          {[
            ["bridal", "Bridal Sets", "bridal"],
            ["necklaces", "Necklaces", "necklace"],
            ["earrings", "Earrings", "jhumkas"],
            ["bangles", "Bangles", "bangles"],
            ["rings", "Rings", "ring"],
            ["silver", "Silver & Payal", "payal"],
          ].map(([id, label, photo]) => (
            <Link key={id} href={`/gallery?cat=${id}`} className="group text-[#590f1e]">
              <div className="relative mb-3 aspect-square overflow-hidden rounded-full ring-1 ring-[#d4b583] ring-offset-4">
                <Image src={`/images/home/${photo}.webp`} alt="" fill quality={92} sizes="(max-width:768px) 32vw, 180px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />
              </div>
              <span className="font-serif text-lg font-semibold md:text-xl">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <PremiumCollections />
      <PremiumServices />

      <section className="bg-[#f8f1e6] px-6 py-14 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 lg:gap-16">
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

      <section className="bg-white px-5 py-14 text-center text-[#590f1e] lg:py-20">
        <h2 className="font-serif text-4xl font-semibold lg:text-5xl">{homeData.whyChoose.title}</h2>
        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-y-8 md:grid-cols-4">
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
