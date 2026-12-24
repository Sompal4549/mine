import React from "react";
import Image from "next/image";
import { Star, MapPin } from "lucide-react";
import testimonialsData from "@/data/testimonials.json";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Customer Testimonials & Reviews",
  description:
    "Read genuine reviews and customer stories from Delhi NCR, Chhapra, and Siwan about our custom jewellery, repairs, and doorstep service.",
  path: "/testimonials",
  imageAlt: "Customer reviews of Shri Swami Jewellers",
  keywords: [
    "jeweller reviews Delhi",
    "customer testimonials",
    "jewellery repair reviews",
    "trusted jeweller Chhapra Siwan",
  ],
});

export default function TestimonialsPage() {
  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Luxury Hero */}
      <section className="relative bg-[#fcf1df] lg:flex lg:min-h-[30vw] lg:items-center">
        <div className="relative aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={testimonialsData.hero.necklaceImage}
            alt="Customer Trust Legacy"
            fill
            priority
            unoptimized
            className="object-cover object-right brightness-[1.04] contrast-[1.05] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fcf1df] via-[#fcf1df]/30 to-transparent lg:bg-gradient-to-r lg:from-[#fcf1df] lg:via-[#fcf1df]/85 lg:to-transparent lg:w-[56%]" />
        </div>

        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-10 pt-6 text-center lg:px-[6%] lg:py-14 lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            {testimonialsData.hero.sectionSubtitle} &middot; 1966
          </p>
          <h1 className="mx-auto mt-3 max-w-xl text-balance font-serif text-[2.4rem] font-semibold leading-[1.06] text-[#590f1e] lg:mx-0 lg:max-w-[46%] lg:text-[clamp(2.8rem,4.1vw,4.4rem)]">
            {testimonialsData.hero.title}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-[#58443b] lg:mx-0">
            {testimonialsData.hero.description}
          </p>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonialsData.testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-[#ffffff] rounded-3xl border-2 border-[#C18A32]/35 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  {/* 5 Stars */}
                  <div className="flex items-center gap-1 text-[#D8A84E]">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#C18A32] font-semibold bg-[#f4f4f5] px-2.5 py-0.5 rounded-full">
                    {item.serviceUsed}
                  </span>
                </div>

                <p className="font-serif italic text-sm sm:text-base text-[#241B19] leading-relaxed">
                  &ldquo;{item.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-[#e7e5e4]/60 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#650D1B]">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-1 text-[#65564E] mt-0.5">
                    <MapPin className="w-3 h-3 text-[#C18A32]" />
                    <span>{item.location}</span>
                  </div>
                </div>
                <span className="text-[11px] text-[#65564E]">{item.year}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
