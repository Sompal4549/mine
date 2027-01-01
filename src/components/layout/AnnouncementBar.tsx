"use client";

﻿import Link from "next/link";
import { useSession } from "next-auth/react";
import { Activity, Heart, MapPin, Phone, ShoppingBag, User } from "lucide-react";
import site from "@/data/site.json";

export default function AnnouncementBar() {
  const { data: session, status } = useSession();
  const signedIn = status === "authenticated" && Boolean(session?.user);
  const accountName = session?.user?.name?.trim().split(/\s+/)[0] || "Account";

  return (
    <div className="bg-[#460b18] text-[11px] font-medium text-[#fff6e8] sm:text-xs">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-8 xl:px-14">
        <Link href="/contact" className="flex min-h-9 items-center gap-2 hover:underline">
          <MapPin size={14} className="text-[#ecc889]" /> Delhi NCR · Chhapra · Siwan
        </Link>
        <span className="hidden lg:block">Three generations of craftsmanship · Since 1966</span>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/live-metal-rates" className="hidden min-h-9 items-center gap-2 text-[#f5d69e] hover:underline sm:flex">
            <Activity size={14} /> Live Rates
          </Link>
          <a href={`tel:${site.phone}`} className="hidden items-center gap-2 border-l border-white/30 pl-5 hover:underline sm:flex">
            <Phone size={13} /> {site.displayPhone}
          </a>
          <Link href="/wishlist" aria-label="Wishlist" className="flex h-7 w-7 items-center justify-center text-[#fff6e8] hover:text-[#ecc889] sm:h-auto sm:w-auto sm:gap-1.5">
            <Heart size={14} />
            <span className="hidden xl:inline">Wishlist</span>
          </Link>
          <Link href="/cart" aria-label="Cart" className="flex h-7 w-7 items-center justify-center text-[#fff6e8] hover:text-[#ecc889] sm:h-auto sm:w-auto sm:gap-1.5">
            <ShoppingBag size={14} />
            <span className="hidden xl:inline">Cart</span>
          </Link>
          <Link href="/auth/mobile-signin" aria-label={signedIn ? `Open account for ${accountName}` : "Sign in"} className="flex h-7 items-center gap-1.5 text-[#fff6e8] hover:text-[#ecc889]">
            <User size={14} />
            <span className="hidden sm:inline">{signedIn ? accountName : "Sign In"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
