import React from "react";
import Image from "next/image";
import EditorialHero from "@/components/common/EditorialHero";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Award,
  Crown,
  Diamond,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sliders,
  Users,
  Wrench,
} from "lucide-react";
import servicesData from "@/data/services.json";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

const advantageIcons: Record<string, typeof Award> = {
  award: Award,
  diamond: Diamond,
  tools: Wrench,
  users: Users,
  shield: ShieldCheck,
};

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
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
  ]);

  return (
    <div className="w-full bg-white text-[#544038]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <EditorialHero
        image={servicesData.hero.necklaceImage}
        eyebrow={servicesData.hero.sectionSubtitle}
        title={servicesData.hero.title}
        description={servicesData.hero.description}
      >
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
      </EditorialHero>

      <section id="our-services" className="scroll-mt-20 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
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
                    <h3 className="font-serif text-2xl font-semibold text-[#590f1e] lg:text-3xl">
                      <Link href={`/services/${service.slug}`} className="hover:underline">{service.title}</Link>
                    </h3>
                  </div>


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

                  {service.slug === "jewellery-repair" ? (
                    <a href={servicesData.urgentRepairBanner.href} className="inline-flex items-center gap-2 border-b border-current py-2 text-sm font-semibold text-[#590f1e]">
                      <Phone size={16} /> Call for Urgent Repair
                    </a>
                  ) : (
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
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#460b18] py-14 text-white lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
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

      <section className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14 pb-8">
        <div className="rounded-2xl border border-[#dfc8a0] bg-[#fffaf0] p-7 lg:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className={eyebrow}>Siwan, Bihar · Local Service</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#590f1e] lg:text-4xl">
                Utensils Sales &amp; Cleaning Service (Siwan Only)
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-[#58443b]">
                For our customers in <strong>Siwan, Bihar</strong>, we also offer stainless steel, brass, copper,
                kansa &amp; pooja utensil sales along with safe, deep cleaning and polishing for blackened or
                festive-used utensils and silverware.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/siwan-utensils"
                className="inline-flex min-h-12 items-center gap-2 bg-[#590f1e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
              >
                Explore Siwan Utensils <ArrowRight size={16} />
              </Link>
              <a
                href={`https://wa.me/918595355297?text=${encodeURIComponent(
                  "Hello Shri Swami Jewellers (Siwan), I want to enquire about utensils / cleaning service in Siwan."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 border-b border-[#986530] px-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
              >
                <MessageCircle size={16} /> WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14 py-14 lg:py-20">
        <p className={`text-center ${eyebrow}`}>{servicesData.advantage.sectionSubtitle}</p>
        <h2 className={`mt-3 text-center ${heading}`}>
          The Shri Swami Jewellers Advantage
        </h2>

        <ul className="mt-12 grid gap-7 lg:grid-cols-5">
          {servicesData.advantage.pillars.map((pillar) => {
            const Icon = advantageIcons[pillar.icon] ?? Award;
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
