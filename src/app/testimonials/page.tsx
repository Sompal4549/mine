import React from "react";
import EditorialHero from "@/components/common/EditorialHero";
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
      <EditorialHero image={testimonialsData.hero.necklaceImage} eyebrow={testimonialsData.hero.sectionSubtitle} title={testimonialsData.hero.title} description={testimonialsData.hero.description} />

      {/* Testimonials Grid */}
      <section>
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonialsData.testimonials.map((item) => (
            <div
              key={item.id}
              className="border-t-2 border-[#be965a] bg-[#fcf7ee] p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* 5 Stars */}
                  <div role="img" aria-label={item.rating + " out of 5 stars"} className="flex items-center gap-1 text-[#986325]">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-sm text-[#C18A32] font-semibold bg-[#f4f4f5] px-2.5 py-0.5 rounded-full">
                    {item.serviceUsed}
                  </span>
                </div>

                <p className="font-serif italic text-xl leading-relaxed text-[#241B19] leading-relaxed">
                  &ldquo;{item.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-[#e7e5e4]/60 flex items-center justify-between text-sm">
                <div>
                  <h2 className="font-serif font-bold text-xl text-[#650D1B]">
                    {item.name}
                  </h2>
                  <div className="flex items-center gap-1 text-[#65564E] mt-0.5">
                    <MapPin className="w-3 h-3 text-[#C18A32]" />
                    <span>{item.location}</span>
                  </div>
                </div>
                <span className="text-sm text-[#65564E]">{item.year}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
