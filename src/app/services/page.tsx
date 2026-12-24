import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Award,
  CheckCircle,
  Clock,
  Crown,
  Diamond,
  House,
  MapPin,
  MessageCircle,
  PenTool,
  Phone,
  ShieldCheck,
  Sliders,
  Users,
  Wrench,
} from "lucide-react";
import servicesData from "@/data/services.json";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Complete Jewellery Solutions",
  description:
    "Explore our complete jewellery services: custom design, repair & restoration, gold customization, traditional making and urgent doorstep repair across Delhi, Chhapra & Siwan.",
  path: "/services",
  image: "/images/og/og-services.jpg",
  imageAlt: "Shri Swami Jewellers jewellery services - design, repair and making",
  keywords: [
    "jewellery services Delhi",
    "custom jewellery design",
    "jewellery repair restoration",
    "doorstep jewellery repair",
    "gold jewellery making",
  ],
});

const eyebrow = "text-xs font-semibold uppercase tracking-[.2em] text-[#855725]";
const heading = "font-serif text-4xl lg:text-5xl font-semibold leading-tight text-[#590f1e]";

const serviceIcons: Record<string, React.ReactNode> = {
  "custom-jewellery-design": <Diamond size={18} strokeWidth={1.5} className="text-[#855725]" />,
  "jewellery-repair": <Wrench size={18} strokeWidth={1.5} className="text-[#855725]" />,
  "jewellery-customization": <Sliders size={18} strokeWidth={1.5} className="text-[#855725]" />,
  "jewellery-making": <Crown size={18} strokeWidth={1.5} className="text-[#855725]" />,
};

export default function ServicesPage() {
  return (
    <div className="w-full bg-white text-[#544038]">
      {/* 1. EDITORIAL LUXURY HERO (Matches Home & About) */}
      <section className="relative bg-[#fcf1df] lg:flex lg:min-h-[34vw] lg:items-center">
        <div className="relative aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={servicesData.hero.necklaceImage || "/images/banners/hero-necklace.webp"}
            alt="Shri Swami Jewellers Craftsmanship Services"
            fill
            priority
            unoptimized
            className="object-cover object-right brightness-[1.04] contrast-[1.05] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fcf1df] via-[#fcf1df]/30 to-transparent lg:bg-gradient-to-r lg:from-[#fcf1df] lg:via-[#fcf1df]/85 lg:to-transparent lg:w-[56%]" />
        </div>

        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-10 pt-6 text-center lg:px-[6%] lg:py-16 lg:text-left">
          <p className={eyebrow}>{servicesData.hero.sectionSubtitle} &middot; 1966</p>
          <h1 className="mx-auto mt-4 max-w-xl text-balance font-serif text-[2.5rem] font-semibold leading-[1.05] text-[#590f1e] lg:mx-0 lg:max-w-[46%] lg:text-[clamp(2.9rem,4.3vw,4.6rem)]">
            {servicesData.hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-7 text-[#58443b] lg:mx-0">
            {servicesData.hero.description}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            <a
              href="#our-services"
              className="inline-flex min-h-12 items-center gap-3 bg-[#590f1e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
            >
              Explore Services <ArrowDown size={16} />
            </a>
            <a
              href="https://wa.me/918595355297?text=Hello%20Shri%20Swami%20Jewellers,%20I%20need%20help%20with%20a%20jewellery%20service."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
            >
              <MessageCircle size={16} /> WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* 2. TRUST & SERVICE UTILITY BAR */}
      <nav
        aria-label="Service highlights"
        className="border-b border-[#e9dcc8] bg-[#fbf5ea]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 py-2 md:grid-cols-4 md:py-4">
          {[
            { icon: PenTool, label: "Custom From Photo", href: "/services/custom-jewellery-design" },
            { icon: House, label: "Urgent Home Repair", href: "/services/jewellery-repair" },
            { icon: Sliders, label: "Old Gold Remodeling", href: "/services/jewellery-customization" },
            { icon: MapPin, label: "Delhi · Chhapra · Siwan", href: "/contact" },
          ].map(({ icon: Icon, label, href }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 items-center justify-center gap-2 border-[#dfcfb7] text-xs font-semibold text-[#620e21] even:border-l hover:underline md:border-l md:text-sm md:first:border-0"
            >
              <Icon size={18} strokeWidth={1.5} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* 3. CORE SERVICES (2x2 EDITORIAL SHOWCASE) */}
      <section id="our-services" className="scroll-mt-20 bg-white px-5 py-14 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-[#e9dcc8] pb-6">
            <div>
              <p className={eyebrow}>Complete Solutions</p>
              <h2 className={`mt-2 ${heading}`}>Craftsmanship &amp; Care Services</h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
            >
              Book Consultation <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
            {servicesData.mainServices.map((service) => (
              <article
                key={service.slug}
                className="group flex flex-col justify-between border-b border-[#e9dcc8] pb-8"
              >
                <div>
                  <Link
                    href={`/services/${service.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#f8f1e6]"
                  >
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      unoptimized
                      className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.1] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                    />
                  </Link>

                  <div className="mt-5 flex items-center gap-2.5">
                    {serviceIcons[service.slug] || <Diamond size={18} className="text-[#855725]" />}
                    <span className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#855725]">
                      Signature Service
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#590f1e] lg:text-3xl">
                    <Link href={`/services/${service.slug}`} className="hover:underline">
                      {service.title}
                    </Link>
                  </h3>

                  <p className="mt-3 text-[15px] leading-7 text-[#58443b]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-3 bg-[#590f1e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
                  >
                    <span>{service.ctaText}</span>
                    <ArrowRight size={16} />
                  </Link>

                  <a
                    href={`https://wa.me/918595355297?text=${encodeURIComponent(
                      `Hello Shri Swami Jewellers, I am interested in ${service.title}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
                  >
                    <MessageCircle size={15} />
                    <span>Discuss on WhatsApp</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SPECIALTY SERVICES: CUSTOM RECREATION & URGENT HOME REPAIR */}
      <section className="bg-[#f8f1e6] px-5 py-14 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
          {/* Card 1: Rare & Traditional Design Recreation */}
          <div className="flex flex-col justify-between bg-[#460b18] p-8 text-white lg:p-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">
                Bespoke Recreation
              </p>
              <h3 className="mt-3 font-serif text-3xl font-medium leading-tight text-white">
                {servicesData.traditionalBanner.title}
              </h3>
              <p className="mt-2 font-serif text-lg italic text-[#f5d69e]">
                {servicesData.traditionalBanner.actionText}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#f6e4db]">
                {servicesData.traditionalBanner.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle size={16} className="mt-0.5 shrink-0 text-[#f5d69e]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-[#bc9059]/40 pt-6">
              <a
                href={servicesData.traditionalBanner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#f5d69e] px-5 py-3 text-sm font-semibold text-[#440918] transition-colors hover:bg-white"
              >
                <MessageCircle size={16} />
                <span>Share Design on WhatsApp</span>
              </a>
              <Link
                href="/services/custom-jewellery-design"
                className="inline-flex items-center gap-2 border-b border-[#f5d69e] pb-1 text-sm font-semibold text-[#f5d69e] hover:text-white"
              >
                <span>Learn More</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Card 2: Urgent Doorstep Repair */}
          <div className="flex flex-col justify-between bg-white p-8 lg:p-10">
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
                  {servicesData.urgentRepairBanner.badge}
                </p>
                <Clock size={18} className="text-[#855725]" />
              </div>

              <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#590f1e]">
                {servicesData.urgentRepairBanner.title}
              </h3>

              <p className="mt-4 text-[15px] leading-7 text-[#58443b]">
                {servicesData.urgentRepairBanner.description}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[#e9dcc8] py-4 text-center">
                {servicesData.urgentRepairBanner.features.map((feat) => (
                  <div key={feat.label} className="text-xs font-semibold text-[#590f1e]">
                    {feat.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href={servicesData.urgentRepairBanner.href}
                className="inline-flex items-center gap-2 bg-[#590f1e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
              >
                <Phone size={15} />
                <span>Call for Urgent Repair</span>
              </a>
              <Link
                href="/services/jewellery-repair"
                className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
              >
                <span>Repair Details</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. KARIGAR PROCESS TIMELINE (Matches About Timeline Band) */}
      <section className="bg-[#460b18] px-6 py-14 text-white lg:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">
            {servicesData.process.sectionSubtitle}
          </p>
          <h2 className="mt-4 text-balance text-center font-serif text-4xl font-medium lg:text-5xl">
            From Your Idea to a Finished Creation
          </h2>

          <ol className="mt-12 grid md:grid-cols-4">
            {servicesData.process.steps.map((step) => (
              <li
                key={step.title}
                className="relative border-l border-[#bc9059] pb-8 pl-7 last:pb-0 md:border-l-0 md:border-t md:px-5 md:pt-8 md:pb-0 md:text-center"
              >
                <span className="absolute -left-[6px] top-3 h-[11px] w-[11px] rotate-45 bg-[#edca91] md:left-1/2 md:-top-[6px]" />
                <p className="font-serif text-2xl text-[#f5d69e]">0{step.step}</p>
                <h3 className="mt-2 font-serif text-2xl font-medium text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#f6e4db]">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. THE SHRI SWAMI JEWELLERS ADVANTAGE (Matches About 5-Column Grid) */}
      <section className="mx-auto max-w-7xl px-6 py-14 lg:py-20">
        <p className={`text-center ${eyebrow}`}>{servicesData.advantage.sectionSubtitle}</p>
        <h2 className={`mt-3 text-center ${heading}`}>
          The Shri Swami Jewellers Advantage
        </h2>

        <ul className="mt-12 grid gap-7 lg:grid-cols-5">
          {[
            { icon: Award, ...servicesData.advantage.pillars[0] },
            { icon: Diamond, ...servicesData.advantage.pillars[1] },
            { icon: Wrench, ...servicesData.advantage.pillars[2] },
            { icon: Users, ...servicesData.advantage.pillars[3] },
            { icon: ShieldCheck, ...servicesData.advantage.pillars[4] },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <li
                key={pillar.title}
                className="flex gap-5 lg:flex-col lg:items-center lg:text-center"
              >
                <Icon className="shrink-0 text-[#986530]" strokeWidth={1.35} size={32} />
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#544038]">
                    {pillar.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
