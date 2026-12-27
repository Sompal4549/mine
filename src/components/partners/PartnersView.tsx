"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Award,
  BadgeCheck,
  Diamond,
  ExternalLink,
  Handshake,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import type { Partner } from "@/lib/partners";

const FILTER_TABS = [
  "All",
  "Hallmarking & Testing",
  "Karigar Workshop",
  "Diamond & Gemstone",
  "Regional Showroom",
  "Bridal & Wedding",
] as const;

export default function PartnersView({ partners }: { partners: Partner[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredPartners = partners.filter((p) => {
    if (selectedCategory === "All") return true;
    return p.category === selectedCategory;
  });

  return (
    <div className="w-full bg-white text-[#544038]">
      {/* 1. EDITORIAL LUXURY HERO */}
      <section className="grid bg-[#fcf1df] lg:h-[min(calc(100svh-7rem),760px)] lg:min-h-[500px] lg:max-h-[calc(100svh-7rem)] lg:grid-cols-[42%_58%]">
        <div className="flex items-center px-5 py-12 text-center sm:px-8 lg:px-[clamp(2rem,6vw,6rem)] lg:py-14 lg:text-left">
          <div className="mx-auto w-full max-w-xl lg:mx-0">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
              Our Partners &amp; Associates &middot; 1966
            </p>
            <h1 className="mt-3 text-balance font-serif text-[2.4rem] font-semibold leading-[1.06] text-[#590f1e] sm:text-5xl lg:text-[clamp(2.8rem,4.1vw,4.4rem)]">
              Trusted Hands Behind Every Creation.
            </h1>
            <p className="mx-auto mt-5 max-w-md text-[15px] leading-7 text-[#58443b] lg:mx-0">
              Fine, dependable jewellery is built through a trusted network of BIS hallmarking centres, certified diamond labs and master artisans with generations of experience.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
              <a
                href="#partner-directory"
                className="inline-flex min-h-12 items-center gap-3 bg-[#590f1e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
              >
                View Our Partners <ArrowDown size={16} />
              </a>
              <a
                href="https://wa.me/918595355297?text=Hello%20Shri%20Swami%20Jewellers,%20I%20would%20like%20to%20discuss%20a%20business%20or%20karigar%20partnership."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
              >
                <Handshake size={16} /> Partner With Us
              </a>
            </div>
          </div>
        </div>

        <div className="relative min-h-[360px] sm:min-h-[440px] lg:min-h-0">
          <Image
            src="/images/partners/partner-5.jpg"
            alt="Shri Swami Jewellers Master Karigar & Partner Network"
            fill
            priority
            unoptimized
            className="object-cover object-[68%_center]"
            sizes="(max-width: 1023px) 100vw, 58vw"
          />
        </div>
      </section>

      {/* 2. TRUST ECOSYSTEM STRIP */}
      <nav aria-label="Partner standards" className="border-b border-[#e9dcc8] bg-[#fbf5ea]">
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 grid-cols-2 py-2 md:grid-cols-4 md:py-4">
          {[
            { icon: BadgeCheck, label: "BIS Hallmarked HUID", href: "/jewellery-guide/gold-hallmark-guide" },
            { icon: ShieldCheck, label: "XRF Purity Verified", href: "/trust-centre" },
            { icon: Diamond, label: "Certified Gemstones", href: "/jewellery-guide/diamond-guide" },
            { icon: Award, label: "60+ Years Guilds", href: "/about" },
          ].map(({ icon: Icon, label, href }) => (
            <Link
              key={label}
              href={href}
              className="flex min-h-11 items-center justify-center gap-2 border-[#dfcfb7] text-xs font-semibold text-[#620e21] even:border-l hover:underline md:border-l md:text-sm md:first:border-0"
            >
              <Icon size={17} strokeWidth={1.5} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* 3. FILTERABLE PARTNER DIRECTORY */}
      <section id="partner-directory" className="scroll-mt-20 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <div className="border-b border-[#e9dcc8] pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
                Verified Network
              </p>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">
                Our Trusted Partners
              </h2>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#e9dcc8]/70 pt-5" role="tablist" aria-label="Filter partners">
              {FILTER_TABS.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`border-b-2 pb-2 text-xs font-semibold uppercase tracking-[.12em] transition-colors sm:text-sm ${
                      isActive
                        ? "border-[#590f1e] text-[#590f1e]"
                        : "border-transparent text-[#855725]/70 hover:text-[#590f1e]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPartners.length === 0 ? (
            <div className="py-16 text-center text-[#65564E]">
              <p className="font-serif text-2xl text-[#590f1e]">
                No partners listed in this category yet.
              </p>
              <p className="mt-2 text-sm">
                Select &ldquo;All&rdquo; to view all our verified jewellery associates.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2">
              {filteredPartners.map((partner) => (
                <article
                  key={partner.id}
                  className="group flex flex-col justify-between border-b border-[#e9dcc8] pb-8"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f8f1e6]">
                      <Image
                        src={partner.logo || "/images/home/temple.webp"}
                        alt={partner.name}
                        fill
                        unoptimized
                        className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.08] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                      />
                      {partner.featured && (
                        <span className="absolute left-4 top-4 bg-[#460b18] px-3 py-1 text-[10px] font-semibold uppercase tracking-[.18em] text-[#f5d69e]">
                          Key Associate
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[.18em] text-[#855725]">
                      <span>{partner.category}</span>
                      <span>&middot;</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} />
                        {partner.city}
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-2xl font-semibold text-[#590f1e] lg:text-3xl">
                      {partner.name}
                    </h3>

                    <p className="mt-3 text-[15px] leading-7 text-[#58443b]">
                      {partner.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <Link
                      href="/doorstep-service"
                      className="inline-flex items-center gap-2 bg-[#590f1e] px-4 py-3 text-xs font-semibold text-white hover:bg-[#780e26] sm:text-sm"
                    >
                      Request Service Near You
                    </Link>
                    {partner.website && (
                      <a
                        href={partner.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border-b border-[#986530] pb-1 text-xs font-semibold text-[#590f1e] hover:text-[#855725] sm:text-sm"
                      >
                        <span>Visit Website</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW WE VET OUR PARTNERS (ROYAL BURGUNDY BAND) */}
      <section className="bg-[#460b18] py-14 text-white lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">
            Uncompromised Quality Standards
          </p>
          <h2 className="mt-4 text-balance text-center font-serif text-4xl font-medium lg:text-5xl">
            Every Partner Shares Our 1966 Promise
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Govt. Recognized Hallmarking",
                desc: "Every bullion & assaying partner follows strict BIS HUID verification and non-destructive XRF purity testing.",
              },
              {
                title: "Generational Craftsmanship",
                desc: "Our artisan workshops bring generations of expertise in traditional hand-forging and delicate engraving.",
              },
              {
                title: "Ethical & Certified Stones",
                desc: "Natural diamonds, Polki, rubies and emeralds are sourced only through verified and ethical gemological partners.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="border-t border-[#bc9059] pt-6 text-center md:px-4"
              >
                <ShieldCheck className="mx-auto mb-3 text-[#f5d69e]" size={26} strokeWidth={1.35} />
                <h3 className="font-serif text-2xl text-[#f5d69e]">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#f6e4db]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BECOME A PARTNER SPLIT CTA */}
      <section className="grid items-center bg-[#f9f2e7] md:grid-cols-2">
        <div className="relative aspect-[3/2] md:h-full md:aspect-auto">
          <Image
            src="/images/partners/partner-3.jpg"
            unoptimized
            fill
            alt="Traditional Indian handcrafted 916 gold bangles"
            className="object-cover"
          />
        </div>
        <div className="max-w-2xl px-6 py-12 lg:p-20">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            Collaborate With Us
          </p>
          <h2 className="my-5 font-serif text-4xl font-semibold leading-tight text-[#590f1e] lg:text-5xl">
            Want to Partner with Shri Swami Jewellers?
          </h2>
          <p className="text-[15px] leading-7 text-[#544038]">
            If you are a certified hallmarking centre, skilled artisan workshop, bridal stylist or regional jewellery associate, we would be happy to discuss working together.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a
              href="https://wa.me/918595355297?text=Hello%20Shri%20Swami%20Jewellers,%20I%20would%20like%20to%20apply%20to%20become%20an%20associate%20partner."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#590f1e] px-6 py-4 text-sm font-semibold text-white hover:bg-[#780e26]"
            >
              <MessageCircle size={16} />
              <span>Discuss Partnership</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
            >
              <span>Contact Form</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
