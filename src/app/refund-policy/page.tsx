import React from "react";
import Link from "next/link";
import { RotateCcw, Wallet, ArrowLeft, CheckCircle } from "lucide-react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Refund & Exchange Policy",
  description:
    "Shri Swami Jewellers refund and exchange policy for jewellery purchases, custom orders, and repair services. Know our return and cancellation rules.",
  path: "/refund-policy",
  imageAlt: "Shri Swami Jewellers refund and exchange policy",
  keywords: [
    "jewellery refund policy",
    "gold jewellery exchange policy",
    "custom order cancellation",
    "jewellery return policy India",
  ],
});

const POLICY_ITEMS = [
  {
    icon: RotateCcw,
    title: "Refund Policy",
    body: [
      "Standard ready-made jewellery par 7 din ke andar refund ka option ho sakta hai.",
      "Refund delivery note ya original order confirmation ke saath process hota hai.",
      "Gold rate ka difference refund ke liye common reason hai.",
    ],
  },
  {
    icon: Wallet,
    title: "Custom Orders",
    body: [
      "Customised aur personalised orders non-refundable ho sakte hain kyunki unki design unique hoti hai.",
      "Advance payment lete hi design process shuru ho jata hai.",
      "Advance ka refund sirf manufacturing se pehle cancel karenge tabhi possible.",
    ],
  },
  {
    icon: ArrowLeft,
    title: "Exchange",
    body: [
      "Exchange ready-made items par possible hai agar size ya design change ho.",
      "Exchange ke liye original condition aur serial number zaroori hai.",
      "Exchange cost refund ke differences par lagu ho sakti hai.",
    ],
  },
  {
    icon: CheckCircle,
    title: "Repair Services",
    body: [
      "Repair ke liye di gayi jewellery ka refund nahi hota.",
      "Repair aur restore ki quality guarantee di jaati hai.",
      "Koi bhi repair failure ho toh repair cost refund honi chahiye.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <div className="w-full bg-[#FAF4E8] text-[#241B19] space-y-8 pb-12">
      <section className="relative w-full pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-8 bg-gradient-to-b from-[#FFF8ED] via-[#FAF4E8] to-[#FAF4E8] border-b border-[#C18A32]/30">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>Refund & Exchange</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#4A101B] leading-tight">
              Refund & Exchange Policy
            </h1>
            <p className="text-sm sm:text-base text-[#65564E] leading-relaxed max-w-2xl">
              Refund ya exchange ki jaankari. Aapke paas koi bhi sawal ho toh hum se raah nahi.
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
            Refund process kaise hota hai?
          </h3>
          <p className="text-sm text-[#D8A84E]/90 mb-5">
            Apna order number aur reason store se share karein. Hum process shuru karenge.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/terms"
              className="inline-flex items-center gap-2 border border-[#D8A84E]/60 text-[#FFF8ED] text-sm font-bold px-6 py-3 rounded-full hover:bg-[#650D1B] transition-colors"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
