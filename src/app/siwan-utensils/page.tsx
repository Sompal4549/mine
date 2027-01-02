import Link from "next/link";
import type { Metadata } from "next";
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  ArrowRight,
} from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Utensils Sales & Cleaning Service in Siwan, Bihar",
  description:
    "Buy quality stainless steel, brass, copper, kansa, and pooja utensils and get expert utensil & silverware cleaning/polishing services in Siwan, Bihar by Shri Swami Jewellers.",
  path: "/siwan-utensils",
  keywords: [
    "utensils shop Siwan Bihar",
    "bartan dukan Siwan",
    "utensil cleaning service Siwan",
    "brass copper cleaning Siwan",
    "silverware polishing Siwan",
    "pooja utensils Siwan Bihar",
    "Shri Swami Jewellers Siwan",
  ],
});

const OFFERINGS = [
  {
    title: "Utensils Sales (Siwan)",
    subtitle: "Daily, Festive & Wedding Bartan",
    points: [
      "Stainless steel cookware, thalis, dinner sets & storage dabbas",
      "Traditional brass (pital), copper (tamba) & kansa utensils",
      "Pooja essentials — kalash, diya, aarti thali, ghanti & panchpatra",
      "Wedding & gifting utensil sets curated to your family budget",
    ],
  },
  {
    title: "Utensil & Metal Cleaning Service",
    subtitle: "Deep Shine & Safe Polishing",
    points: [
      "Brass (pital), copper (tamba) & kansa deep cleaning & stain removal",
      "Silver pooja items, idols, thalis & silverware mirror polishing",
      "Restore dull, blackened or festive-used utensils to bright finish",
      "Gentle, metal-safe process with transparent per-piece/batch pricing",
    ],
  },
];

export default function SiwanUtensilsPage() {
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
    { name: "Siwan Utensils & Cleaning", url: "/siwan-utensils" },
  ]);
  const serviceSchema = serviceJsonLd({
    name: "Utensils Sales & Cleaning Service — Siwan, Bihar",
    description:
      "Stainless steel, brass, copper, kansa, and pooja utensil sales plus professional metal & silverware cleaning/polishing in Siwan, Bihar.",
    path: "/siwan-utensils",
    serviceType: "Utensil Sales and Metal Cleaning Service",
    areaServed: ["Siwan", "Siwan, Bihar"],
  });

  const waUrl = `https://wa.me/918595355297?text=${encodeURIComponent(
    "Hello Shri Swami Jewellers (Siwan), I want to enquire about utensils / cleaning service in Siwan, Bihar."
  )}`;

  return (
    <main className="min-h-screen bg-[#fbf6ee] text-[#241B19]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      {/* Hero */}
      <section className="bg-[#590f1e] py-14 text-white lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f5d69e]/40 bg-[#f5d69e]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[.16em] text-[#f5d69e]">
              <MapPin className="h-3.5 w-3.5" /> Exclusive for Siwan, Bihar
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight lg:text-5xl">
              Utensils Sales &amp; Cleaning Service in Siwan
            </h1>
            <p className="mt-4 text-base leading-7 text-[#f3e3da]">
              Alongside our heritage gold &amp; silver jewellery, Shri Swami Jewellers also serves families in{" "}
              <strong>Siwan, Bihar</strong> with quality kitchen, pooja &amp; wedding utensils and professional
              cleaning &amp; polishing for brass, copper, kansa, and silverware.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
              </a>
              <a
                href="tel:+918595355297"
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-[#f5d69e]/60 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/20"
              >
                <Phone className="h-4 w-4" /> Call +91 85953 55297
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Two Core Cards */}
      <section className="mx-auto max-w-[1440px] px-3 py-14 sm:px-8 lg:py-20 xl:px-14">
        <div className="grid gap-8 md:grid-cols-2">
          {OFFERINGS.map((card, idx) => (
            <article
              key={card.title}
              className="rounded-2xl border border-[#e5d4ba] bg-white p-7 shadow-sm lg:p-9"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#fbf5ea] text-[#590f1e]">
                {idx === 0 ? <Store className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[.16em] text-[#986530]">
                {card.subtitle}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#590f1e]">
                {card.title}
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-[#58443b]">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#986530]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Service Notice */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#dfc8a0] bg-[#fffaf0] p-6 sm:flex-row sm:items-center lg:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#590f1e]" />
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">
                Serving Siwan Town &amp; Nearby Areas
              </h3>
              <p className="mt-1 text-sm text-[#6e5245]">
                Currently available exclusively at our <strong>Siwan, Bihar</strong> location. Contact us for
                current utensil stock, bulk wedding orders, or cleaning turnaround timings.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-[#590f1e] px-5 text-sm font-semibold text-white hover:bg-[#430a16]"
          >
            Book / Contact <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
