import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, FileText, MapPin, ShieldCheck, Wrench } from "lucide-react";
import EditorialHero from "@/components/common/EditorialHero";
import DoorstepRequestForm from "@/components/services/DoorstepRequestForm";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/structured-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Doorstep Jewellery Repair in Delhi NCR & Bihar",
  description:
    "Request a verified doorstep jewellery repair assessment in Delhi NCR, Chhapra and Siwan. See eligible services, safety process, job cards and workshop limits before booking.",
  path: "/doorstep-service",
  image: "/images/og/og-services.jpg",
  imageAlt: "Verified doorstep jewellery repair service by Shri Swami Jewellers",
  keywords: [
    "doorstep jewellery repair Delhi NCR",
    "jewellery repair Chhapra",
    "jewellery repair Siwan",
    "home jewellery repair Bihar",
    "verified jewellery repair service",
  ],
});

const SERVICE = serviceJsonLd({
  name: "Doorstep Jewellery Repair Service",
  description: "Verified doorstep assessment and eligible minor jewellery repair service across Delhi NCR, Chhapra and Siwan.",
  serviceType: "Jewellery repair and restoration",
  path: "/doorstep-service",
});

const BREADCRUMBS = breadcrumbJsonLd([
  { name: "Home", url: "/" },
  { name: "Services", url: "/services" },
  { name: "Doorstep Jewellery Service", url: "/doorstep-service" },
]);

const DOORSTEP_FAQS = [
  { question: "Is every jewellery repair completed at home?", answer: "No. Eligible minor repairs are assessed at your location. Diamond setting, major restoration and high-value work may be handled at a verified workshop or partner location." },
  { question: "Is the technician visit confirmed in advance?", answer: "Yes. Our team checks your pincode, service and urgency before confirming availability by phone or WhatsApp." },
  { question: "What happens if the jewellery needs to go to a workshop?", answer: "The item description, before-condition, applicable weight, sealed handover and customer approval are recorded on the job card." },
  { question: "Where is doorstep service available?", answer: "Current coverage includes selected areas of Delhi NCR, Chhapra and Siwan. Availability is confirmed by pincode." },
];

const onsiteServices = [
  { icon: Wrench, title: "Minor repair assessment", text: "Chain links, clasps, earring pins and similar issues are checked at your location first." },
  { icon: ShieldCheck, title: "Documented handover", text: "Before-condition, item details and customer approval are recorded before work begins." },
  { icon: MapPin, title: "Area-based availability", text: "We check your pincode and assign the available Shri Swami team or verified partner." },
];

const workshopServices = [
  "Diamond setting or stone replacement",
  "Major resizing, melting or remodelling",
  "Antique or heirloom restoration",
  "High-value pieces needing insured custody",
];

export default function DoorstepServicePage() {
  return (
    <div className="w-full bg-white text-[#544038]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SERVICE) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMBS) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(DOORSTEP_FAQS)) }} />

      <EditorialHero
        image="/images/home/workshop.webp"
        eyebrow="VERIFIED DOORSTEP SERVICE"
        title="Eligible Jewellery Repair, With a Clear Process at Your Doorstep."
        description="Request an assessment for eligible minor repairs in Delhi NCR, Chhapra and Siwan. We confirm the service area, item and scope before a visit."
      >
        <a href="#request-service" className="inline-flex min-h-12 items-center bg-[#590f1e] px-6 text-sm font-semibold text-white hover:bg-[#780e26]">Request an Assessment</a>
        <Link href="/services/jewellery-repair" className="inline-flex min-h-11 items-center border-b border-[#986530] text-sm font-semibold text-[#590f1e]">View Repair Service</Link>
      </EditorialHero>

      <section className="border-b border-[#e9dcc8] bg-[#fbf5ea] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">How it works</p>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">Safe, documented and area-aware</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {onsiteServices.map(({ icon: Icon, title, text }) => (
              <div key={title} className="border-t border-[#c49a59] pt-5">
                <Icon className="text-[#855725]" size={25} strokeWidth={1.4} />
                <h3 className="mt-3 font-serif text-2xl font-semibold text-[#590f1e]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#58443b]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="request-service" className="scroll-mt-24 bg-white py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 items-start gap-10 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">Before you book</p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">What stays at home and what goes to a workshop?</h2>
            <p className="mt-5 text-[15px] leading-7 text-[#58443b]">The technician starts with an inspection. If the repair cannot be completed safely at your location, the item will not be moved without a documented receipt, sealed handover and your clear approval.</p>

            <div className="mt-8 border border-[#e9dcc8] bg-[#fbf5ea] p-5">
              <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#590f1e]"><FileText size={21} className="text-[#855725]" /> Workshop-only examples</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#58443b]">
                {workshopServices.map((item) => <li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#855725]" />{item}</li>)}
              </ul>
            </div>

            <p className="mt-6 text-xs leading-5 text-[#65564e]">Final scope, estimate, liability limits and workshop handover terms are confirmed with customer approval on the written job card.</p>
          </div>
          <Suspense fallback={<div className="border border-[#d8b778] bg-white p-7 text-sm text-[#65564e]">Loading booking form…</div>}>
            <DoorstepRequestForm />
          </Suspense>
        </div>
      </section>

      <section className="bg-[#460b18] px-5 py-12 text-center text-white lg:py-16">
        <h2 className="font-serif text-4xl font-medium text-[#f5d69e]">Need a trusted local associate?</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#f6e4db]">Browse the partner directory to find an available associate or showroom near your location.</p>
        <Link href="/partners" className="mt-6 inline-flex min-h-12 items-center bg-[#f5d69e] px-6 text-sm font-semibold text-[#460b18] hover:bg-white">Find a Partner</Link>
      </section>

      <section className="bg-[#fbf5ea] px-5 py-14 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">Clear answers before booking</p>
          <h2 className="mt-2 text-center font-serif text-4xl font-semibold text-[#590f1e]">Doorstep service FAQs</h2>
          <div className="mt-8 divide-y divide-[#dfcfb7] border-y border-[#dfcfb7]">
            {DOORSTEP_FAQS.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="cursor-pointer list-none pr-6 font-serif text-xl font-semibold text-[#590f1e] marker:hidden">{faq.question}<span className="float-right text-[#855725] group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm leading-6 text-[#58443b]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
