"use client";

import Image from "next/image";
import Link from "next/link";

interface PremiumHeroProps {
  badge: string;
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
}

export default function PremiumHero({
  badge,
  title,
  description,
  primaryCta,
  secondaryCta,
  image,
  imageAlt,
}: PremiumHeroProps) {
  return (
    <section className="relative w-full bg-[#FAF7F1] overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          className="object-cover object-right opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F1]/100 via-[#FAF7F1]/55 to-transparent" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="lg:max-w-[45%] space-y-10 lg:space-y-12">
            <div className="inline-flex items-center gap-2">
              <span className="w-3 h-[1px] bg-[#C6A15B]" />
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-[#C6A15B]">
                {badge}
              </span>
              <span className="w-3 h-[1px] bg-[#C6A15B]" />
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl font-bold text-[#690D20] leading-tight tracking-tight">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-[#4A101B]/85 leading-relaxed max-w-lg">
              {description}
            </p>

            <div className="flex items-center gap-4 sm:gap-6 text-[10px] sm:text-xs font-medium text-[#4A101B]/70 border-t border-[#C6A15B]/30 pt-6 sm:pt-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]" />
              <span>60+ Years of Legacy</span>
              <span className="w-px h-4 bg-[#C6A15B]/40 mx-1 hidden sm:block" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]" />
              <span>Trusted Craftsmanship</span>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                href={primaryCta.href}
                className="inline-flex items-center gap-2 bg-[#690D20] text-[#ffffff] text-sm sm:text-base font-semibold px-8 sm:px-10 py-3.5 sm:py-4 rounded-full hover:bg-[#4F0A19] transition-all shadow-lg shadow-[#690D20]/25"
              >
                {primaryCta.label}
                <span className="text-xs sm:text-sm">→</span>
              </Link>
              <Link
                href={secondaryCta.href}
                className="inline-flex items-center gap-2 bg-transparent border border-[#690D20]/30 text-[#690D20] text-sm sm:text-base font-semibold px-8 sm:px-10 py-3.5 sm:py-4 rounded-full hover:bg-[#690D20]/10 transition-all"
              >
                {secondaryCta.label}
              </Link>
            </div>
          </div>

          <div className="lg:max-w-[55%] relative h-[560px] sm:h-[660px] lg:h-[760px] w-full flex items-center justify-center">
            <div className="relative w-full h-full max-w-sm sm:max-w-md lg:max-w-xl shadow-2xl shadow-[#690D20]/30">
              <Image
                src={image}
                alt={imageAlt}
                fill
                className="object-cover rounded-[16px] border border-[#C6A15B]/50"
                sizes="(max-width: 1024px) 100vw, 55vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
