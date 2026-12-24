import React from "react";
import Link from "next/link";
import { Lock, ShieldCheck, Eye, Mail } from "lucide-react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "Shri Swami Jewellers privacy policy covering how we collect, use, and protect your personal data when you use our website or contact us.",
  path: "/privacy",
  imageAlt: "Shri Swami Jewellers privacy policy",
  keywords: [
    "privacy policy jeweller",
    "personal data protection India",
    "cookies policy jewellery store",
    "Shri Swami Jewellers privacy",
  ],
});

const POLICY_ITEMS = [
  {
    icon: Eye,
    title: "Information We Collect",
    body: [
      "Jab aap website par form bharte hain ya humse contact karte hain, toh hum naam, email, phone aur message collect karte hain.",
      "Kuch bhi aapki consent ke bina collect nahi kiya jata.",
    ],
  },
  {
    icon: Lock,
    title: "How We Use Your Information",
    body: [
      "Aapki information sirf order process karne, query ka jawab dene aur service dene ke liye use hoti hai.",
      "Kisi third party ko apni marzi se share nahi kiya jata.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Data Security",
    body: [
      "Hamari data security ke liye ye sab steps lein zaruri hain. Website HTTPS par chalti hai.",
      "Aapki information safe rakhne ke liye ye guidelines follow ki jati hain.",
    ],
  },
  {
    icon: Mail,
    title: "Your Rights",
    body: [
      "Aap apni personal information dekhne ya update karne ka right rakhte hain.",
      "Koi data remove karna ya uski permission lena chahte hain toh humse contact karein.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="w-full bg-[#FAF4E8] text-[#241B19] space-y-8 pb-12">
      <section className="relative w-full pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-8 bg-gradient-to-b from-[#FFF8ED] via-[#FAF4E8] to-[#FAF4E8] border-b border-[#C18A32]/30">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>Privacy Policy</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#4A101B] leading-tight">
              Privacy Policy
            </h1>
            <p className="text-sm sm:text-base text-[#65564E] leading-relaxed max-w-2xl">
              Aapki personal information ka how aur why. Aapki privacy kamyabi ka bharosa hai.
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
            Privacy ke baare mein koi sawal ho toh humse baat karein.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/refund-policy"
              className="inline-flex items-center gap-2 border border-[#D8A84E]/60 text-[#FFF8ED] text-sm font-bold px-6 py-3 rounded-full hover:bg-[#650D1B] transition-colors"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
