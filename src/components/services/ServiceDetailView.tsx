"use client";

import React, { useState } from "react";
import Image from "next/image";
import EditorialHero from "@/components/common/EditorialHero";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Crown,
  Diamond,
  Hammer,
  Handshake,
  Infinity as InfinityIcon,
  MapPin,
  MessageCircle,
  Pencil,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  AntiqueJewelleryIcon,
  BangleIcon,
  HandHoldingGemIcon,
  PolishRefurbishIcon,
  RingIcon,
  ScallopedQualityBadgeIcon,
  StoneSettingIcon,
  TempleShrineIcon,
} from "@/components/common/CustomIcons";
import BeforeAfterSlider from "@/components/common/BeforeAfterSlider";
import EnquiryModal from "@/components/common/EnquiryModal";
import GalleryLightbox from "@/components/common/GalleryLightbox";

interface ServiceDetailViewProps {
  data: any;
}

const eyebrow = "text-xs font-semibold uppercase tracking-[.2em] text-[#855725]";
const heading = "font-serif text-4xl lg:text-5xl font-semibold leading-tight text-[#590f1e]";

export default function ServiceDetailView({ data }: ServiceDetailViewProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const isCustomDesign = data.slug === "custom-jewellery-design";
  const isRepair = data.slug === "jewellery-repair";
  const isCustomization = data.slug === "jewellery-customization";
  const isMaking = data.slug === "jewellery-making";

  const galleryImagesForLightbox = (data.galleryImages || []).map((img: any) => ({
    src: img.src,
    alt: img.alt,
    title: img.title,
  }));

  const getRepairOfferingIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("chain")) return <Diamond className="w-5 h-5 text-[#855725]" />;
    if (t.includes("ring")) return <RingIcon className="w-5 h-5 text-[#855725]" />;
    if (t.includes("bangle")) return <BangleIcon className="w-5 h-5 text-[#855725]" />;
    if (t.includes("stone")) return <StoneSettingIcon className="w-5 h-5 text-[#855725]" />;
    if (t.includes("polish")) return <PolishRefurbishIcon className="w-5 h-5 text-[#855725]" />;
    if (t.includes("antique")) return <AntiqueJewelleryIcon className="w-5 h-5 text-[#855725]" />;
    return <Diamond className="w-5 h-5 text-[#855725]" />;
  };

  const getWhyChooseIcon = (title: string, iconKey?: string) => {
    const t = title.toLowerCase();
    if (t.includes("craftsmanship") || t.includes("bespoke") || iconKey === "gem" || iconKey === "diamond") {
      return <Diamond className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />;
    }
    if (t.includes("trusted") || t.includes("transparent gold") || t.includes("density") || iconKey === "shield") {
      return <ShieldCheck className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />;
    }
    if (t.includes("handling") || t.includes("careful")) {
      return <HandHoldingGemIcon className="w-7 h-7 text-[#986530]" />;
    }
    if (t.includes("pricing") || iconKey === "handshake") {
      return <Handshake className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />;
    }
    if (t.includes("regional") || iconKey === "crown") {
      return <Crown className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />;
    }
    if (t.includes("polish") || t.includes("care") || iconKey === "award") {
      return <PolishRefurbishIcon className="w-7 h-7 text-[#986530]" />;
    }
    if (t.includes("heritage") || iconKey === "users") {
      return <Users className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />;
    }
    return <Diamond className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />;
  };

  return (
    <div className="w-full bg-white text-[#544038]">
      <EditorialHero
        image={data.heroBanner}
        eyebrow={data.badge}
        title={data.title}
        description={data.heroSubtitle}
      >
        <button
          type="button"
          onClick={() => setEnquiryOpen(true)}
          className="inline-flex min-h-12 items-center gap-3 bg-[#590f1e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
        >
          <span>{data.ctaButtonText || "Start Enquiry"}</span>
          <ArrowRight size={16} />
        </button>
        <a
          href={`https://wa.me/918595355297?text=${encodeURIComponent(
            data.bottomCta?.whatsappMessage ||
              `Hello Shri Swami Jewellers, I have an enquiry regarding ${data.title}.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
        >
          <MessageCircle size={16} /> WhatsApp Us
        </a>
      </EditorialHero>

      {/* 2. UTILITY & TRUST BAR */}
      <nav
        aria-label="Service quick links"
        className="border-b border-[#e9dcc8] bg-[#fbf5ea]"
      >
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 grid-cols-2 py-2 md:grid-cols-4 md:py-4">
          {[
            { icon: ArrowLeft, label: "All Services", href: "/services" },
            { icon: ShieldCheck, label: "100% BIS Hallmarked", href: "/trust-centre" },
            { icon: Calculator, label: "Price Calculators", href: "/calculators" },
            { icon: MapPin, label: "Delhi · Chhapra · Siwan", href: "/contact" },
          ].map(({ icon: Icon, label, href }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 items-center justify-center gap-2 border-[#dfcfb7] text-xs font-semibold text-[#620e21] even:border-l hover:underline md:border-l md:text-sm md:first:border-0"
            >
              <Icon size={17} strokeWidth={1.5} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* 3. SPECIFIC SERVICE CONTENT */}
      {isCustomDesign && (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 items-center gap-10 md:grid-cols-12 lg:gap-16">
            <div className="space-y-5 md:col-span-6">
              <p className={eyebrow}>Bespoke Creation</p>
              <h2 className={heading}>{data.introHeading}</h2>
              <p className="text-[15px] leading-7 text-[#58443b]">
                {data.introDescription[0]}
              </p>
              <ul className="space-y-3 pt-1">
                {data.features.map((feat: string) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm font-medium text-[#241B19]"
                  >
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#986530]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex items-center gap-3 bg-[#590f1e] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
                >
                  <Pencil size={16} />
                  <span>{data.ctaButtonText}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#f8f1e6]">
                <Image
                  src={data.featureImage || "/images/home/sketch.webp"}
                  alt="Gold collar necklace with emeralds and pearl drops"
                  fill
                  unoptimized
                  className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.08]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {isRepair && (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 items-center gap-10 md:grid-cols-12 lg:gap-14">
            <div className="space-y-6 md:col-span-6">
              <div>
                <p className={eyebrow}>Precision Restoration</p>
                <h2 className={`mt-2 ${heading}`}>{data.introHeading}</h2>
                <p className="mt-3 text-[15px] leading-7 text-[#58443b]">
                  {data.introDescription[0]}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {data.repairOfferings.map((item: any) => (
                  <div
                    key={item.title}
                    className="flex flex-col items-center space-y-2 border border-[#e9dcc8] bg-[#fbf5ea] p-4 text-center"
                  >
                    <div className="flex h-10 w-10 items-center justify-center border border-[#d4b583] bg-white">
                      {getRepairOfferingIcon(item.title)}
                    </div>
                    <span className="font-serif text-sm font-semibold leading-tight text-[#590f1e]">
                      {item.title}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex items-center gap-3 bg-[#590f1e] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
                >
                  <span>{data.ctaButtonText}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="flex justify-center md:col-span-6">
              <BeforeAfterSlider
                beforeImage={data.beforeAfter.beforeImage}
                afterImage={data.beforeAfter.afterImage}
                subtitle={data.beforeAfter.subtitle}
              />
            </div>
          </div>
        </section>
      )}

      {isCustomization && (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14 space-y-10">
            <div className="text-center">
              <p className={eyebrow}>Why Choose Our Customization Service</p>
              <h2 className={`mt-2 ${heading}`}>{data.whyChooseCustomization.title}</h2>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {data.whyChooseCustomization.pillars.map((pillar: any, idx: number) => {
                const icons = [
                  <Diamond key={1} className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />,
                  <TempleShrineIcon key={2} className="w-7 h-7 text-[#986530]" />,
                  <ScallopedQualityBadgeIcon key={3} className="w-7 h-7 text-[#986530]" />,
                  <InfinityIcon key={4} className="w-7 h-7 text-[#986530]" strokeWidth={1.35} />,
                ];
                return (
                  <div
                    key={pillar.title}
                    className="flex flex-col items-center border-t border-[#e9dcc8] pt-6 text-center"
                  >
                    <div className="mb-3">{icons[idx]}</div>
                    <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#58443b]">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {isMaking && (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 items-center gap-10 md:grid-cols-12 lg:gap-16">
            <div className="space-y-5 md:col-span-6">
              <p className={eyebrow}>Hand-Forged Karigari</p>
              <h2 className={heading}>{data.introHeading}</h2>
              <p className="text-[15px] leading-7 text-[#58443b]">
                {data.introDescription[0]}
              </p>
              <ul className="space-y-3 pt-1">
                {data.features.map((feat: string) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm font-medium text-[#241B19]"
                  >
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#986530]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex items-center gap-3 bg-[#590f1e] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#780e26]"
                >
                  <Hammer size={16} />
                  <span>{data.ctaButtonText}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#f8f1e6]">
                <Image
                  src={data.featureImage || "/images/home/workshop.webp"}
                  alt="Hand engraving a gold kada"
                  fill
                  unoptimized
                  className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.08]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. 5-STEP ROYAL BURGUNDY PROCESS TIMELINE (Matches About Timeline) */}
      <section className="bg-[#460b18] py-14 text-white lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">
            {data.processSubtitle}
          </p>
          <h2 className="mt-4 text-balance text-center font-serif text-4xl font-medium lg:text-5xl">
            {data.processTitle}
          </h2>

          <ol className="mt-12 grid md:grid-cols-5">
            {data.processSteps.map((step: any) => (
              <li
                key={step.title}
                className="relative border-l border-[#bc9059] pb-8 pl-7 last:pb-0 md:border-l-0 md:border-t md:px-4 md:pt-8 md:pb-0 md:text-center"
              >
                <span className="absolute -left-[6px] top-3 h-[11px] w-[11px] rotate-45 bg-[#edca91] md:left-1/2 md:-top-[6px]" />
                <p className="font-serif text-2xl text-[#f5d69e]">0{step.step}</p>
                <h3 className="mt-2 font-serif text-xl font-medium text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#f6e4db] sm:text-sm">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {isRepair && data.doorstepService && (
        <section id="doorstep" className="scroll-mt-28 bg-[#f9f2e7] px-6 py-12 text-center">
          <h2 className={heading}>{data.doorstepService.title}</h2>
          <p className="mx-auto my-5 max-w-2xl leading-7">{data.doorstepService.description}</p>
          <button type="button" onClick={() => setEnquiryOpen(true)} className="bg-[#590f1e] px-6 py-3 text-sm font-semibold text-white">
            Check Doorstep Availability
          </button>
        </section>
      )}

      {/* 5. CURATED WORK GALLERY (Matches Collections & Home) */}
      {data.galleryImages && data.galleryImages.length > 0 && (
        <section className="bg-[#f8f1e6] py-14 lg:py-20">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#e9dcc8] pb-5">
              <div>
                <p className={eyebrow}>{data.gallerySubtitle}</p>
                <h2 className={`mt-2 ${heading}`}>{data.galleryTitle}</h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 border-b border-[#986530] pb-1 text-sm font-semibold text-[#590f1e] hover:text-[#855725]"
              >
                Full Photo Gallery <ArrowRight size={15} />
              </Link>
            </div>

            <div
              className={`grid gap-6 ${
                data.galleryImages.length === 5
                  ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                  : "grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {data.galleryImages.map((img: any, idx: number) => (
                <button
                  type="button"
                  key={img.src}
                  onClick={() => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                  className="group text-left"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      unoptimized
                      className="object-cover brightness-[1.04] contrast-[1.05] saturate-[1.1] motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 font-serif text-lg font-semibold text-[#590f1e] group-hover:underline">
                    {img.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. WHY CHOOSE SHRI SWAMI JEWELLERS */}
      {data.whyChoosePillars && (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
            <div className="text-center">
              {data.whyChooseSubtitle && (
                <p className={eyebrow}>{data.whyChooseSubtitle}</p>
              )}
              <h2 className={`mt-2 ${heading}`}>{data.whyChooseHeading}</h2>
            </div>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {data.whyChoosePillars.map((p: any) => (
                <div
                  key={p.title}
                  id={p.id}
                  className="scroll-mt-28 flex flex-col items-center border-t border-[#e9dcc8] pt-6 text-center"
                >
                  <div className="mb-3">{getWhyChooseIcon(p.title, p.icon)}</div>
                  <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">
                    {p.title}
                  </h3>
                  {p.description && (
                    <p className="mt-2 text-sm leading-6 text-[#58443b]">
                      {p.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. SERVICE FAQS ACCORDION */}
      {data.faqs && data.faqs.length > 0 && (
        <section className="bg-[#f9f2e7] px-5 py-14 lg:py-20">
          <div className="mx-auto max-w-3xl">
            <p className={`text-center ${eyebrow}`}>Common Questions</p>
            <h2 className={`mt-2 text-center ${heading}`}>
              Frequently Asked Questions
            </h2>

            <div className="mt-10 divide-y divide-[#dfcfb7] border-y border-[#dfcfb7]">
              {data.faqs.map((faq: any, idx: number) => {
                const isOpen = activeFaq === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left font-serif text-lg font-semibold text-[#590f1e] hover:text-[#855725] sm:text-xl"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#855725] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 text-[15px] leading-7 text-[#58443b]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. BOTTOM ROYAL BURGUNDY CTA (Matches Home Bottom CTA) */}
      <section className="bg-[#490b19] px-5 py-14 text-center text-white lg:py-20">
        <p className="text-xs uppercase tracking-[.18em] text-[#f1d49f]">
          Delhi NCR &middot; Chhapra &middot; Siwan
        </p>
        <h2 className="mx-auto my-5 max-w-3xl font-serif text-4xl leading-tight lg:text-5xl">
          {data.bottomCta.title}
        </h2>
        <p className="mx-auto mb-8 max-w-xl text-sm leading-6 text-[#f6e4db]">
          {data.bottomCta.subtitle}
        </p>
        <div className="flex flex-wrap justify-center gap-4 text-sm font-semibold">
          <a
            href={`https://wa.me/918595355297?text=${encodeURIComponent(
              data.bottomCta.whatsappMessage
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#f5d69e] px-6 py-4 text-[#490b19] transition-colors hover:bg-white"
          >
            <MessageCircle size={17} />
            <span>{data.bottomCta.buttonText}</span>
          </a>
          <button
            type="button"
            onClick={() => setEnquiryOpen(true)}
            className="inline-flex items-center gap-2 border border-[#f5d69e] px-6 py-4 text-white transition-colors hover:bg-white/10"
          >
            <span>Enquire Online</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Global Interactive Modals */}
      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultService={data.title}
      />

      <GalleryLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={galleryImagesForLightbox}
        currentIndex={lightboxIndex}
        onNext={() =>
          setLightboxIndex((prev) => (prev + 1) % galleryImagesForLightbox.length)
        }
        onPrev={() =>
          setLightboxIndex(
            (prev) =>
              (prev - 1 + galleryImagesForLightbox.length) %
              galleryImagesForLightbox.length
          )
        }
      />
    </div>
  );
}
