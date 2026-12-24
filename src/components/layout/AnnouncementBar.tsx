import Link from "next/link";
import { Activity, MapPin, Phone } from "lucide-react";
import site from "@/data/site.json";

export default function AnnouncementBar() {
  return (
    <div className="bg-[#460b18] text-[11px] font-medium text-[#fff6e8] sm:text-xs">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-8 xl:px-14">
        <Link href="/contact" className="flex min-h-9 items-center gap-2 hover:underline">
          <MapPin size={14} className="text-[#ecc889]" /> Delhi NCR · Chhapra · Siwan
        </Link>
        <span className="hidden lg:block">Three generations of craftsmanship · Since 1966</span>
        <div className="flex items-center gap-5">
          <Link href="/live-metal-rates" className="flex min-h-9 items-center gap-2 text-[#f5d69e] hover:underline">
            <Activity size={14} /> Live Rates
          </Link>
          <a href={`tel:${site.phone}`} className="hidden items-center gap-2 border-l border-white/30 pl-5 hover:underline sm:flex">
            <Phone size={13} /> {site.displayPhone}
          </a>
        </div>
      </div>
    </div>
  );
}
