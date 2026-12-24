import React from "react";
import Link from "next/link";
import { FileText, ShieldCheck, Award, RefreshCw } from "lucide-react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "Shri Swami Jewellers terms and conditions governing purchases, custom orders, repairs, and website use. Read our policies before placing an order.",
  path: "/terms",
  imageAlt: "Shri Swami Jewellers terms and conditions",
  keywords: [
    "jewellery terms and conditions",
    "custom order policy India",
    "jewellery repair terms",
    "Shri Swami Jewellers policies",
  ],
});

const POLICY_ITEMS = [
  {
    icon: ShieldCheck,
    title: "General Terms",
    body: [
      "Yeh terms and conditions Shri Swami Jewellers ki website aur services par laagu hote hain.",
      "Website use karne ya order dene se pehle yeh sab policies dhyan se padh lein.",
      "Order place karke aap in terms se agree karte hain.",
    ],
  },
  {
    icon: FileText,
    title: "Orders & Customisation",
    body: [
      "Sab orders confirmation ke baad process kiye jaate hain.",
      "Custom design orders ke liye advance payment laga ho sakti hai jo non-refundable hai.",
      "Design approval ke baad koi change possible nahi hota agar karigari shuru ho chuki ho.",
    ],
  },
  {
    icon: Award,
    title: "Pricing & Payments",
    body: [
      "Dikhai gayi prices estimated hain aur final bill gold rate ke hisaab se bana hota hai.",
      "Payment cash, UPI, card ya bank transfer dwara kiye ja sakte hain.",
      "Taxes aur making charges alag se lagu honge.",
    ],
  },
  {
    icon: RefreshCw,
    title: "Repair & Restoration",
    body: [
      "Repair aur restoration services ka timeframe damage ke hisaab se alag hota hai.",
      "Old jewellery jo repair ke liye di jaati hai, uski zimmedari customer ki hoti hai delivery tak.",
      "Repair ke baad gahne ki quality guarantee di jaati hai.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="w-full bg-[#FAF4E8] text-[#241B19] space-y-8 pb-12">
      <section className="relative w-full pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-8 bg-gradient-to-b from-[#FFF8ED] via-[#FAF4E8] to-[#FAF4E8] border-b border-[#C18A32]/30">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>Terms & Conditions</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#4A101B] leading-tight">
              Terms & Conditions
            </h1>
            <p className="text-sm sm:text-base text-[#65564E] leading-relaxed max-w-2xl">
              Shri Swami Jewellers ke saath shopping karne se pehle hamari terms and conditions padh lein.
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {POLICY_ITEMS.map((item, i) => (
            <article
              key={i}
              className="bg-[#FFF8ED] border border-[#C18A32]/35 rounded-2xl p-5 sm:p-7 shadow-xs hover:border-[#C18A32]/70 transition-all"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#650D1B] text-[#D8A84E] flex items-center justify-center shadow-xs">
                  <item.icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B]">
                    {item.title}
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {item.body.map((p, pIndex) => (
                      <p key={pIndex} className="text-sm text-[#241B19] leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto bg-[#4A101B] text-[#FFF8ED] rounded-3xl p-6 sm:p-8 shadow-lg text-center">
          <h3 className="font-serif text-xl sm:text-2xl font-bold mb-3">
            Kuch sawal hain?
          </h3>
          <p className="text-sm text-[#D8A84E]/90 mb-5">
            Agar koi term clear nahi hai, toh humse baat karein. Hum clarify karne mein khushi mehsoos karenge.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-2 border border-[#D8A84E]/60 text-[#FFF8ED] text-sm font-bold px-6 py-3 rounded-full hover:bg-[#650D1B] transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
