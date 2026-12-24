"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CardCarousel } from "@/components/common/CardCarousel";

export function CollectionsCarousel({ collections }: { collections: any[] }) {
  const renderItem = (col: any) => (
    <div
      key={col.id}
      className="bg-[#ffffff] rounded-3xl border-2 border-[#C18A32]/40 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/10">
        <Image
          src={col.image}
          alt={col.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-4 left-4 bg-[#650D1B] text-[#ffffff] text-xs font-serif font-bold px-3 py-1 rounded-full shadow border border-[#C18A32]/50">
          {col.tag}
        </span>
      </div>
      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#650D1B]">
            {col.name}
          </h3>
          <p className="font-serif text-sm italic text-[#C18A32] font-semibold">
            {col.subtitle}
          </p>
          <p className="text-xs sm:text-sm text-[#65564E] leading-relaxed pt-1">
            {col.description}
          </p>
        </div>
        <div className="pt-2">
          <Link
            href={col.href}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#650D1B] hover:text-[#4A101B] group-hover:gap-2.5 transition-all"
          >
            <span>{col.cta}</span>
            <ArrowRight className="w-4 h-4 text-[#C18A32]" />
          </Link>
        </div>
      </div>
    </div>
  );

  return <CardCarousel items={collections} renderItem={renderItem} />;
}
