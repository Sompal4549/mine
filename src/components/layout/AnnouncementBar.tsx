"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Activity, Heart, MapPin, Phone, ShoppingBag, User } from "lucide-react";
import site from "@/data/site.json";

export default function AnnouncementBar() {
  const { data: session, status } = useSession();
  const signedIn = status === "authenticated" && Boolean(session?.user);
  const userImage = session?.user?.image || "";
  const accountName =
    session?.user?.name?.trim().split(/\s+/)[0] ||
    session?.user?.email?.split("@")[0] ||
    "Account";

  return (
    <div className="bg-[#460b18] text-[10.5px] font-medium text-[#fff6e8] sm:text-xs">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-8 xl:px-14">
        <Link href="/contact" className="flex min-h-8 min-w-0 items-center gap-1.5 whitespace-nowrap hover:underline sm:min-h-9 sm:gap-2">
          <MapPin size={13} className="shrink-0 text-[#ecc889] sm:h-[14px] sm:w-[14px]" />
          <span className="truncate">
            <span className="sm:hidden">Delhi · Chhapra · Siwan</span>
            <span className="hidden sm:inline">Delhi NCR · Chhapra · Siwan</span>
          </span>
        </Link>
        <span className="hidden lg:block whitespace-nowrap">Three generations of craftsmanship · Since 1966</span>
        <div className="flex shrink-0 items-center gap-2 sm:gap-5">
          <Link href="/live-metal-rates" className="hidden min-h-9 items-center gap-2 text-[#f5d69e] hover:underline sm:flex">
            <Activity size={14} /> Live Rates
          </Link>
          <a href={`tel:${site.phone}`} className="hidden items-center gap-2 border-l border-white/30 pl-5 hover:underline sm:flex">
            <Phone size={13} /> {site.displayPhone}
          </a>
          <Link href="/wishlist" aria-label="Wishlist" className="flex h-7 w-7 shrink-0 items-center justify-center text-[#fff6e8] hover:text-[#ecc889] sm:h-auto sm:w-auto sm:gap-1.5">
            <Heart size={14} />
            <span className="hidden xl:inline">Wishlist</span>
          </Link>
          <Link href="/cart" aria-label="Cart" className="flex h-7 w-7 shrink-0 items-center justify-center text-[#fff6e8] hover:text-[#ecc889] sm:h-auto sm:w-auto sm:gap-1.5">
            <ShoppingBag size={14} />
            <span className="hidden xl:inline">Cart</span>
          </Link>
          <Link
            href="/auth/mobile-signin"
            aria-label={signedIn ? `Open account for ${accountName}` : "Sign in"}
            className="flex h-7 shrink-0 items-center gap-1 whitespace-nowrap text-[#fff6e8] hover:text-[#ecc889] sm:gap-1.5"
          >
            {signedIn && userImage ? (
              <img
                src={userImage}
                alt={accountName}
                referrerPolicy="no-referrer"
                className="h-5 w-5 shrink-0 rounded-full object-cover ring-1 ring-[#ecc889]"
              />
            ) : (
              <User size={14} className={signedIn ? "text-[#ecc889]" : ""} />
            )}
            <span className={signedIn ? "max-w-[68px] truncate sm:max-w-none" : "hidden sm:inline"}>
              {signedIn ? accountName : "Sign In"}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
