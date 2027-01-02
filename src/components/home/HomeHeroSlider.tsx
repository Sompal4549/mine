"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

type HeroSlide = {
  id: string;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  image: string;
  imageAlt: string;
  fit?: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  meta: string;
};

function SlideLink({ href, children, primary = false }: { href: string; children: React.ReactNode; primary?: boolean }) {
  const className = primary
    ? "inline-flex min-h-12 items-center gap-3 bg-[#f5d69e] px-5 text-sm font-semibold text-[#440918] transition-colors hover:bg-white"
    : "inline-flex min-h-11 items-center gap-2 border-b border-[#efcc94] text-sm text-white transition-colors hover:text-[#efcc94]";
  return href.startsWith("http") ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a> : <Link href={href} className={className}>{children}</Link>;
}

export default function HomeHeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = slides[active] ?? slides[0];

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (!current) return null;

  const move = (direction: number) => setActive((index) => (index + direction + slides.length) % slides.length);

  return (
    <section
      aria-label="Explore Shri Swami Jewellers"
      aria-roledescription="carousel"
      className="relative isolate flex h-[calc(100svh-5.6rem)] min-h-[520px] max-h-[760px] flex-col overflow-hidden bg-[#300610] text-white lg:block lg:h-[min(calc(100svh-7rem),760px)] lg:min-h-[500px] lg:max-h-[calc(100svh-7rem)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
    >
      <div className="relative min-h-[190px] w-full flex-1 overflow-hidden bg-[#24040c] lg:absolute lg:inset-0 lg:h-full lg:bg-transparent">
        {slides.map((slide, index) => (
          <div key={slide.id} aria-hidden={index !== active} className={`absolute inset-0 transition-opacity duration-700 ${index === active ? "z-0 opacity-100" : "-z-10 opacity-0"}`}>
            <div className="relative h-full w-full lg:absolute lg:inset-0 lg:left-[45%] lg:w-auto">
              <Image
                src={slide.image}
                alt={slide.imageAlt}
                fill
                priority={index === 0}
                unoptimized
                className={slide.fit === "contain" ? "object-contain object-center" : "object-cover object-top lg:object-[68%_center]"}
                sizes="(max-width: 1023px) 100vw, 55vw"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] shrink-0 items-center px-3.5 pb-2.5 pt-4 sm:px-8 sm:pt-6 xl:px-14 lg:h-full lg:min-h-0 lg:pb-28 lg:pt-24">
        <div className="w-full max-w-4xl lg:max-w-[54%]" aria-live="polite">
          <p className="flex items-center gap-2.5 text-[9.5px] font-semibold uppercase tracking-[.22em] text-[#f2d29c] sm:gap-3 sm:text-[10px] sm:tracking-[.24em]">
            <span className="h-px w-6 bg-current sm:w-9" />{current.badge}
          </p>
          <h1 className="mt-2 w-full max-w-[min(100%,900px)] text-balance font-serif text-[clamp(1.75rem,4.8vw,5rem)] font-medium leading-[1.06] tracking-[-0.025em] break-words sm:mt-3 lg:mt-8">
            {current.title}<br /><em className="text-[#f6d89e]">{current.highlight}</em>
          </h1>
          <p className="mt-2 line-clamp-2 max-w-lg text-[13px] leading-5 text-[#fff4e5] sm:mt-3 sm:line-clamp-3 sm:text-sm sm:leading-6 md:text-base lg:mt-6 lg:line-clamp-none lg:leading-7">{current.description}</p>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[.14em] text-[#f5d69e] sm:mt-3 sm:text-xs sm:tracking-[.16em] lg:mt-5">{current.meta}</p>
          <div className="mt-3.5 flex flex-wrap items-center gap-4 sm:mt-5 sm:gap-5 lg:mt-8">
            <SlideLink href={current.primaryCta.href} primary>{current.primaryCta.label}<ArrowRight size={16} /></SlideLink>
            <SlideLink href={current.secondaryCta.href}>{current.secondaryCta.label}</SlideLink>
          </div>
        </div>
      </div>

      <div className="relative z-20 flex shrink-0 items-center justify-between px-3.5 pb-3.5 pt-1 sm:px-8 sm:pb-5 xl:px-14 lg:absolute lg:bottom-6 lg:left-0 lg:right-0 lg:mx-auto lg:w-full lg:max-w-[1440px] lg:pb-0 lg:pt-0">
        <div className="flex items-center gap-2" aria-label="Choose a hero slide">
          {slides.map((slide, index) => <button key={slide.id} type="button" aria-label={`Show ${slide.badge}`} aria-current={index === active} onClick={() => setActive(index)} className={`h-1.5 transition-all ${index === active ? "w-10 sm:w-12 bg-[#f5d69e]" : "w-4 sm:w-5 bg-white/45 hover:bg-white/80"}`} />)}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={paused ? "Resume slider" : "Pause slider"} onClick={() => setPaused((value) => !value)} className="hidden h-10 w-10 items-center justify-center border border-white/35 text-white hover:bg-white/10 sm:flex">{paused ? <Play size={15} /> : <Pause size={15} />}</button>
          <button type="button" aria-label="Previous slide" onClick={() => move(-1)} className="flex h-9 w-9 items-center justify-center border border-white/35 text-white hover:bg-white/10 sm:h-10 sm:w-10"><ArrowLeft size={16} /></button>
          <button type="button" aria-label="Next slide" onClick={() => move(1)} className="flex h-9 w-9 items-center justify-center border border-white/35 text-white hover:bg-white/10 sm:h-10 sm:w-10"><ArrowRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}
