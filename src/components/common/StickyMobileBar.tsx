"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Phone, ArrowUp } from "lucide-react";
import siteData from "@/data/site.json";
import { usePathname } from "next/navigation";

interface StickyMobileBarProps {
  pageContext?: string;
}

export default function StickyMobileBar({ pageContext }: StickyMobileBarProps) {
  const pathname = usePathname();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [portraitVisible, setPortraitVisible] = useState(false);

  useEffect(() => {
    if (pathname !== "/about") return;
    const portrait = document.getElementById("founder-portrait");
    if (!portrait) return;
    const observer = new IntersectionObserver(([entry]) => setPortraitVisible(entry.isIntersecting));
    observer.observe(portrait);
    return () => observer.disconnect();
  }, [pathname]);

  const whatsappText = encodeURIComponent(
    `Hello Shri Swami Jewellers, I am visiting ${pageContext || pathname} and would like to discuss my jewellery requirement.`
  );
  const whatsappUrl = `https://wa.me/918595355297?text=${whatsappText}`;
  const telUrl = `tel:${siteData.phone}`;

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Hide on routes that have their own sticky action bars or admin controls
  if (
    pathname.startsWith("/product/") ||
    pathname.startsWith("/admin") ||
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname === "/track-order" ||
    pathname === "/wishlist"
  ) {
    return null;
  }
  if (pathname === "/" && !showScrollTop) return null;
  if (pathname === "/about" && (!showScrollTop || portraitVisible)) return null;

  return (
    <>
      {/* Sticky Mobile Action Bar - WhatsApp & Call */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center gap-3 border-t border-[#dac6a2] bg-white px-4 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] lg:hidden">
        {/* WhatsApp Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex gap-2 items-center justify-center w-[35%] h-11 rounded-full text-sm font-semibold bg-gradient-to-tr from-[#105a48] to-[#187456] text-white shadow-[0_8px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.7)] transform hover:scale-105 transition-all duration-300 flex-shrink-0"
        >
          <MessageCircle className="w-5 h-5 text-white fill-current transition-transform duration-300 group-hover:rotate-12" /> WhatsApp
        </a>

        {/* Call Button */}
        <a
          href={telUrl}
          aria-label="Call Shri Swami Jewellers"
          className="flex gap-2 items-center justify-center w-[35%] h-11 rounded-full text-sm font-semibold bg-gradient-to-tr from-[#B37B24] via-[#F3CE7B] to-[#D8A84E] text-[#4A101B] shadow-[0_8px_25px_rgba(216,168,78,0.45)] hover:shadow-[0_12px_32px_rgba(216,168,78,0.7)] transform hover:scale-105 transition-all duration-300 flex-shrink-0"
        >
          <Phone className="w-5 h-5 text-[#4A101B] fill-[#4A101B] transition-transform duration-300" /> Call
        </a>
      </div>

      {/* Scroll To Top */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-20 right-5 sm:right-6 z-50 w-10 h-10 rounded-full bg-[#ffffff] border border-[#C18A32]/60 text-[#650D1B] shadow-md hover:bg-[#fafaf9] hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex items-center justify-center lg:hidden"
        >
          <ArrowUp className="w-5 h-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </button>
      )}
    </>
  );
}
