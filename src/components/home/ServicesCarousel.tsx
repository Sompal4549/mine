"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Diamond,
  Sliders,
  Crown,
  Hammer,
  Home as HomeIcon,
  ArrowRight,
} from "lucide-react";
import { CrossedToolsIcon } from "@/components/common/CustomIcons";
import { CardCarousel } from "@/components/common/CardCarousel";

export function ServicesCarousel({ items }: { items: any[] }) {
  const renderItem = (service: any) => {
    const icons: Record<string, React.ReactNode> = {
      diamond: <Diamond className="w-4 h-4 text-[#650D1B]" />,
      tools: <CrossedToolsIcon className="w-4 h-4 text-[#650D1B]" />,
      sliders: <Sliders className="w-4 h-4 text-[#650D1B]" />,
      crown: <Crown className="w-4 h-4 text-[#650D1B]" />,
      hammer: <Hammer className="w-4 h-4 text-[#650D1B]" />,
      home: <HomeIcon className="w-4 h-4 text-[#650D1B]" />,
    };
    return (
      <Link
        key={service.id}
        href={service.href}
        className="group bg-[#ffffff] rounded-2xl border border-[#D8A84E]/40 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col text-left"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl">
          <Image
            src={service.image}
            alt={service.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-full bg-[#fafaf9] border border-[#D8A84E] flex items-center justify-center -mt-8 mb-2 shadow-sm relative z-10">
              {icons[service.icon] || <Diamond className="w-4 h-4 text-[#650D1B]" />}
            </div>
            <h3 className="font-serif text-base font-bold text-[#4A101B] group-hover:text-[#650D1B] transition-colors">
              {service.title}
            </h3>
            <p className="text-xs text-[#65564E] leading-relaxed mt-1">
              {service.description}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#650D1B] hover:text-[#4A101B] transition-colors">
              {service.ctaText}
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </Link>
    );
  };

  return <CardCarousel items={items} renderItem={renderItem} />;
}
