import Image from "next/image";
import React from "react";
import Link from "next/link";

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" aria-label="Shri Swami Jewellers home" className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2">
      <Image src="/brand-mark.svg" alt="" width={48} height={54} unoptimized priority className="h-auto w-8 sm:w-12" />
      <span className="flex flex-col items-center gap-0.5 whitespace-nowrap sm:gap-1">
        <span className={`font-serif text-[18px] font-semibold leading-none tracking-tight sm:text-[26px] ${inverted ? "text-[#ffebc7]" : "text-[#650d1b]"}`}>
          Shri Swami
        </span>
        <span className={`flex items-center gap-1 text-[8px] font-semibold uppercase leading-none tracking-[.18em] sm:gap-1.5 sm:text-[10px] sm:tracking-[.24em] ${inverted ? "text-[#e4b871]" : "text-[#865716]"}`}>
          <span className="h-px w-1.5 bg-current sm:w-3" />
          Jewellers
          <span className="h-px w-1.5 bg-current sm:w-3" />
        </span>
      </span>
    </Link>
  )
}

export function OrnamentalDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-3 text-[#C18A32] select-none ${className}`}>
      <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#C18A32]/60 to-[#C18A32]" />
      <span className="text-sm font-serif">❖</span>
      <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#C18A32]/60 to-[#C18A32]" />
    </div>
  );
}

export function FiligreeCorner({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none text-[#C18A32]/30 ${className}`}>
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        <path
          d="M4 44 V12 C4 7.58172 7.58172 4 12 4 H44"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M10 40 V16 C10 12.6863 12.6863 10 16 10 H40"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.4" />
      </svg>
    </div>
  );
}

export function GoldSealBadge({ className = "" }: { className?: string }) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center p-2 rounded-full border-2 border-[#D8A84E] bg-gradient-to-b from-[#ffffff] via-[#fafaf9] to-[#e7e5e4] shadow-sm select-none ${className}`}
    >
      <div className="w-14 h-14 rounded-full border border-dashed border-[#C18A32] flex flex-col items-center justify-center text-center p-1">
        <span className="font-serif text-lg font-bold text-[#650D1B] leading-none">60</span>
        <span className="text-[8px] font-semibold tracking-wider uppercase text-[#C18A32] leading-tight">
          Years
        </span>
        <span className="text-[7.5px] text-[#65564E] leading-none">of Trust</span>
      </div>
    </div>
  );
}
