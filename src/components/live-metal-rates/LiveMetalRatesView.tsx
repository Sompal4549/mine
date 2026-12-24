"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Clock,
  TrendingUp,
  AlertTriangle,
  Activity,
  Calculator,
  ArrowRight,
  Coins,
} from "lucide-react";
import { OrnamentalDivider } from "@/components/common/Ornaments";

interface IndianRate {
  purity: string;
  instrument_id: string;
  value: number | null;
  original_value: number | null;
  original_unit: string;
  status: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING";
  is_trading_day: boolean;
  date: string;
  am_pm: "AM" | "PM" | null;
  source: string;
  timestamp: string;
  currency: string;
  unit: string;
}

interface InternationalRate {
  metal: string;
  symbol: string;
  pricePerOunceInr: number | null;
  pricePerGramInr: number | null;
  pricePerTenGramsInr: number | null;
  pricePerKgInr: number | null;
  purityRates: {
    "24k": number | null;
    "22k": number | null;
    "18k": number | null;
    "14k": number | null;
  } | null;
  unit: string;
  currency: string;
  lastUpdated: string;
  provider: string;
  status: "LIVE" | "DELAYED" | "STALE" | "UNAVAILABLE";
  message?: string;
}

interface RatesResponse {
  indianRates: IndianRate[];
  internationalRates: InternationalRate[];
  lastUpdated: string;
  indianStatus: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING";
  provider: string;
}

const INDIAN_STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    dotColor: string;
  }
> = {
  FINAL: {
    label: "FINAL",
    color: "text-[#1A5C2E]",
    bgColor: "bg-[#E8F5E9]",
    borderColor: "border-[#C8E6C9]",
    dotColor: "bg-[#2E7D32]",
  },
  PROVISIONAL: {
    label: "PROVISIONAL",
    color: "text-[#9E6E20]",
    bgColor: "bg-[#FFF8E1]",
    borderColor: "border-[#FFECB3]",
    dotColor: "bg-[#C18A32]",
  },
  ESTIMATED: {
    label: "ESTIMATED",
    color: "text-[#C65102]",
    bgColor: "bg-[#FFF3E0]",
    borderColor: "border-[#FFE0B2]",
    dotColor: "bg-[#E65100]",
  },
  MISSING: {
    label: "UNAVAILABLE",
    color: "text-[#C62828]",
    bgColor: "bg-[#FBE9E7]",
    borderColor: "border-[#FFCCBC]",
    dotColor: "bg-[#C62828]",
  },
};

const INTERNATIONAL_STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    dotColor: string;
  }
> = {
  LIVE: {
    label: "LIVE",
    color: "text-[#1A5C2E]",
    bgColor: "bg-[#E8F5E9]",
    borderColor: "border-[#C8E6C9]",
    dotColor: "bg-[#2E7D32]",
  },
  DELAYED: {
    label: "DELAYED",
    color: "text-[#9E6E20]",
    bgColor: "bg-[#FFF8E1]",
    borderColor: "border-[#FFECB3]",
    dotColor: "bg-[#C18A32]",
  },
  STALE: {
    label: "STALE",
    color: "text-[#C65102]",
    bgColor: "bg-[#FFF3E0]",
    borderColor: "border-[#FFE0B2]",
    dotColor: "bg-[#E65100]",
  },
  UNAVAILABLE: {
    label: "UNAVAILABLE",
    color: "text-[#C62828]",
    bgColor: "bg-[#FBE9E7]",
    borderColor: "border-[#FFCCBC]",
    dotColor: "bg-[#C62828]",
  },
};

function formatINR(value: number | null): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    day: "2-digit",
    month: "short",
  });
}

function MetalBadge({
  code,
  variant,
}: {
  code: string;
  variant: "gold" | "silver" | "platinum";
}) {
  const styles =
    variant === "gold"
      ? "bg-gradient-to-br from-[#F3CE7B] via-[#D8A84E] to-[#B37B24] text-[#4A101B] border-[#C18A32]"
      : variant === "silver"
        ? "bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8] text-[#1E293B] border-[#94A3B8]"
        : "bg-gradient-to-br from-[#E2E8F0] via-[#94A3B8] to-[#64748B] text-white border-[#64748B]";

  return (
    <div
      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-serif text-xs font-extrabold shadow-xs ${styles}`}
    >
      {code}
    </div>
  );
}

function getRateValueByUnit(
  rate: IndianRate | undefined,
  unit: "1g" | "10g" | "1kg"
): number | null {
  if (!rate || rate.value === null) return null;
  if (unit === "10g") return rate.value * 10;
  if (unit === "1kg") return rate.value * 1000;
  return rate.value;
}

function getRateUnitLabel(unit: "1g" | "10g" | "1kg"): string {
  if (unit === "10g") return "per 10 grams";
  if (unit === "1kg") return "per 1 kilogram";
  return "per gram";
}

function SourceBadge({ source }: { source: string }) {
  const isIBJA = source.toLowerCase().includes("ibja");
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${
        isIBJA
          ? "bg-[#E8F5E9] text-[#1A5C2E] border border-[#C8E6C9]"
          : "bg-[#FFF8E1] text-[#9E6E20] border border-[#FFECB3]"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isIBJA ? "bg-[#2E7D32]" : "bg-[#C18A32]"
        }`}
      />
      {isIBJA ? "IBJA" : "Market"}
    </span>
  );
}

function RateCard({
  rate,
  label,
  subtitle,
  badgeCode,
  variant,
  isFeatured = false,
  unit,
}: {
  rate: IndianRate | undefined;
  label: string;
  subtitle: string;
  badgeCode: string;
  variant: "gold" | "silver" | "platinum";
  isFeatured?: boolean;
  unit: "1g" | "10g" | "1kg";
}) {
  if (!rate) return null;
  const status =
    INDIAN_STATUS_CONFIG[rate.status] || INDIAN_STATUS_CONFIG["MISSING"];
  const displayValue = getRateValueByUnit(rate, unit);
  const displayUnit = getRateUnitLabel(unit);
  const isAvailable = rate.value !== null;

  return (
    <article
      className={`group relative rounded-2xl border p-5 transition-all duration-300 hover:shadow-lg ${
        isFeatured
          ? "bg-gradient-to-br from-[#FFF9F0] to-[#F5EBDD] border-[#C18A32]/70 shadow-sm"
          : "bg-[#FFF8ED] border-[#C18A32]/35 shadow-xs"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <MetalBadge code={badgeCode} variant={variant} />
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${status.borderColor} ${status.bgColor}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${status.dotColor} ${
              rate.status === "PROVISIONAL" || rate.status === "FINAL"
                ? "animate-pulse"
                : ""
            }`}
          />
          <span
            className={`text-[10px] font-bold ${status.color} uppercase tracking-wide`}
          >
            {status.label}
          </span>
        </div>
      </div>

      <h3 className="font-serif text-lg font-bold text-[#4A101B] tracking-tight">
        {label}
      </h3>
      <p className="text-xs text-[#65564E] mt-0.5 mb-4">{subtitle}</p>

      {isAvailable && displayValue !== null ? (
        <div className="space-y-2">
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#650D1B] leading-tight tracking-tight tabular-nums">
              ₹{formatINR(displayValue)}
            </p>
            <p className="text-xs text-[#65564E] font-medium mt-0.5">
              {displayUnit}
            </p>
          </div>
          {rate.am_pm && (
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#650D1B] bg-[#FAF4E8] px-2.5 py-0.5 rounded-full border border-[#C18A32]/25">
              <Clock className="w-3 h-3 text-[#C18A32]" />
              <span>{rate.am_pm} Session</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-4 text-center bg-[#FAF4E8] rounded-xl border border-[#C18A32]/20">
          <AlertTriangle className="w-5 h-5 text-[#C18A32] mx-auto mb-1" />
          <p className="text-xs text-[#65564E] font-medium">
            {rate.status === "MISSING"
              ? "Rate not available"
              : "Trading day closed"}
          </p>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-[#C18A32]/20 flex items-center justify-between gap-2 text-[11px] text-[#65564E]">
        <span className="inline-flex items-center gap-1.5 font-medium truncate">
          <Clock className="w-3.5 h-3.5 text-[#C18A32] flex-shrink-0" />
          {rate.date ? formatDate(rate.date) : "N/A"}
        </span>
        <SourceBadge source={rate.source} />
      </div>
    </article>
  );
}

function InternationalSpotCard({
  metal,
  title,
  badgeCode,
  variant,
  unitNote,
}: {
  metal: InternationalRate | undefined;
  title: string;
  badgeCode: string;
  variant: "gold" | "silver" | "platinum";
  unitNote: string;
}) {
  if (!metal) return null;
  const status =
    INTERNATIONAL_STATUS_CONFIG[metal.status] ||
    INTERNATIONAL_STATUS_CONFIG["UNAVAILABLE"];
  const isAvailable =
    metal.pricePerGramInr !== null ||
    metal.pricePerOunceInr !== null ||
    metal.pricePerKgInr !== null;

  return (
    <article className="bg-[#FFF8ED] rounded-2xl border border-[#C18A32]/35 p-5 shadow-xs hover:shadow-lg transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <MetalBadge code={badgeCode} variant={variant} />
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${status.borderColor} ${status.bgColor}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${status.dotColor} ${
              metal.status === "LIVE" ? "animate-pulse" : ""
            }`}
          />
          <span
            className={`text-[10px] font-bold ${status.color} uppercase tracking-wide`}
          >
            {status.label}
          </span>
        </div>
      </div>

      <h3 className="font-serif text-lg font-bold text-[#4A101B] tracking-tight">
        {title}
      </h3>
      <p className="text-xs text-[#65564E] mt-0.5 mb-4">{unitNote}</p>

      {isAvailable ? (
        <div className="space-y-2">
          {metal.pricePerGramInr !== null && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF4E8] border border-[#C18A32]/25">
              <span className="text-xs text-[#65564E] font-medium">Per Gram</span>
              <span className="font-serif text-lg font-bold text-[#650D1B] tabular-nums">
                ₹{formatINR(metal.pricePerGramInr)}
              </span>
            </div>
          )}
          {metal.pricePerOunceInr !== null && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF4E8] border border-[#C18A32]/25">
              <span className="text-xs text-[#65564E] font-medium">
                Per Troy Ounce
              </span>
              <span className="font-serif text-base font-bold text-[#4A101B] tabular-nums">
                ₹{formatINR(metal.pricePerOunceInr)}
              </span>
            </div>
          )}
          {metal.pricePerKgInr !== null && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF4E8] border border-[#C18A32]/25">
              <span className="text-xs text-[#65564E] font-medium">
                Per Kilogram
              </span>
              <span className="font-serif text-base font-bold text-[#4A101B] tabular-nums">
                ₹{formatINR(metal.pricePerKgInr)}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-6 text-center bg-[#FAF4E8] rounded-xl border border-[#C18A32]/20">
          <AlertTriangle className="w-5 h-5 text-[#C18A32] mx-auto mb-1" />
          <p className="text-xs text-[#65564E] font-medium">
            {metal.message || "Rate unavailable"}
          </p>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-[#C18A32]/20 flex items-center justify-between gap-2 text-[11px] text-[#65564E]">
        <span className="inline-flex items-center gap-1.5 font-medium truncate">
          <Clock className="w-3.5 h-3.5 text-[#C18A32] flex-shrink-0" />
          {metal.lastUpdated ? formatTime(metal.lastUpdated) : "N/A"}
        </span>
        <span className="truncate font-semibold text-[#4A101B]">
          {metal.provider}
        </span>
      </div>
    </article>
  );
}

function LoadingSkeletons() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-[#FFF8ED] rounded-2xl border border-[#C18A32]/30 p-5 animate-pulse space-y-3"
          >
            <div className="flex justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#E7D6C1]" />
              <div className="w-16 h-6 rounded-full bg-[#E7D6C1]" />
            </div>
            <div className="h-5 bg-[#E7D6C1] rounded w-2/3" />
            <div className="h-3 bg-[#E7D6C1] rounded w-1/2" />
            <div className="h-8 bg-[#E7D6C1] rounded w-3/4 pt-2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LiveMetalRatesView() {
  const [rates, setRates] = useState<RatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<"1g" | "10g" | "1kg">("1g");

  const fetchRates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/metal-rates", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch rates");
      const data = await res.json();
      setRates(data);
      setError(null);
    } catch {
      setError("Unable to fetch metal rates. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
    const interval = setInterval(fetchRates, 30000);
    return () => clearInterval(interval);
  }, [fetchRates]);

  const findIndianRate = (purity: string) =>
    rates?.indianRates.find((r) => r.purity === purity);

  const indianGold24k = findIndianRate("24K");
  const indianGold22k = findIndianRate("22K");
  const indianGold18k = findIndianRate("18K");
  const indianGold14k = findIndianRate("14K");
  const indianSilverWholesale = findIndianRate("Silver 999 (IBJA Wholesale)");
  const indianPt999Wholesale = findIndianRate("Pt999 (IBJA Wholesale)");
  const indianPt950Retail = findIndianRate("Pt950 (Retail)");

  const intlGold = rates?.internationalRates.find((r) => r.symbol === "XAU");
  const intlSilver = rates?.internationalRates.find((r) => r.symbol === "XAG");
  const intlPlatinum = rates?.internationalRates.find((r) => r.symbol === "XPT");

  return (
    <div className="w-full text-[#241B19] bg-[#FAF4E8] pb-12">
      {/* 1. HERITAGE HERO SECTION */}
      <section className="relative w-full bg-gradient-to-b from-[#FFF8ED] via-[#FAF4E8] to-[#FAF4E8] border-b border-[#C18A32]/30 pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl space-y-3 text-left">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
                <span className="w-5 h-[1px] bg-[#C18A32]" />
                <span>LIVE BULLION BENCHMARK</span>
                <span className="w-5 h-[1px] bg-[#C18A32]" />
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#4A101B] leading-tight">
                Live Metal Rates
              </h1>

              <p className="text-sm sm:text-[15px] text-[#65564E] leading-relaxed max-w-xl">
                Real-time Indian IBJA wholesale benchmarks for Gold, Silver &amp; Platinum alongside international live spot prices in INR.
              </p>

              <OrnamentalDivider className="justify-start my-2" />
            </div>

            {/* Unit Selector Pills + Refresh */}
            <div className="flex flex-wrap items-center gap-3">
              {rates && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#65564E] px-3 py-2 rounded-full bg-[#FFF8ED] border border-[#C18A32]/35">
                  <Activity className="w-3.5 h-3.5 text-[#C18A32]" />
                  <span>Synced: {formatTime(rates.lastUpdated)}</span>
                </div>
              )}

              <div
                className="inline-flex items-center p-1 rounded-full bg-[#FFF8ED] border border-[#C18A32]/40 shadow-xs"
                role="group"
                aria-label="Select weight unit"
              >
                {(
                  [
                    { value: "1g", label: "1g" },
                    { value: "10g", label: "10g" },
                    { value: "1kg", label: "1 kg" },
                  ] as const
                ).map((u) => (
                  <button
                    key={u.value}
                    type="button"
                    onClick={() => setSelectedUnit(u.value)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      selectedUnit === u.value
                        ? "bg-[#650D1B] text-[#FFF8ED] shadow-xs"
                        : "text-[#65564E] hover:text-[#4A101B]"
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={fetchRates}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-[#650D1B] hover:bg-[#4A101B] text-[#FFF8ED] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full shadow-sm transition-all disabled:opacity-50"
                aria-label="Refresh metal rates"
              >
                <RefreshCw
                  className={`w-4 h-4 text-[#D8A84E] ${loading ? "animate-spin" : ""}`}
                />
                <span>{loading ? "Refreshing…" : "Refresh"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN RATES CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8 space-y-8">
        {error && (
          <div
            className="bg-[#FBE9E7] border border-[#FFCCBC] rounded-2xl p-4 flex items-center gap-3"
            role="alert"
          >
            <AlertTriangle className="w-5 h-5 text-[#C62828] flex-shrink-0" />
            <p className="text-sm text-[#C62828] font-medium">{error}</p>
          </div>
        )}

        {loading && !rates ? (
          <LoadingSkeletons />
        ) : rates ? (
          <>
            {/* SECTION A: GOLD IBJA BENCHMARKS */}
            <section aria-labelledby="indian-gold-heading" className="space-y-4">
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FFF8ED] border border-[#C18A32]/35">
                <div className="w-9 h-9 rounded-xl bg-[#650D1B] text-[#D8A84E] flex items-center justify-center flex-shrink-0">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="indian-gold-heading"
                    className="font-serif text-lg sm:text-xl font-bold text-[#4A101B]"
                  >
                    Gold — IBJA Wholesale Benchmarks
                  </h2>
                  <p className="text-xs text-[#65564E]">
                    Official daily Indian Bullion &amp; Jewellers Association rates ({getRateUnitLabel(selectedUnit)})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <RateCard
                  rate={indianGold24k}
                  label="24K Gold (999)"
                  subtitle="Pure fine gold benchmark"
                  badgeCode="24K"
                  variant="gold"
                  isFeatured
                  unit={selectedUnit}
                />
                <RateCard
                  rate={indianGold22k}
                  label="22K Gold (916)"
                  subtitle="Standard hallmark jewellery"
                  badgeCode="22K"
                  variant="gold"
                  isFeatured
                  unit={selectedUnit}
                />
                <RateCard
                  rate={indianGold18k}
                  label="18K Gold (750)"
                  subtitle="Diamond & studded jewellery"
                  badgeCode="18K"
                  variant="gold"
                  unit={selectedUnit}
                />
                <RateCard
                  rate={indianGold14k}
                  label="14K Gold (585)"
                  subtitle="Lightweight daily wear"
                  badgeCode="14K"
                  variant="gold"
                  unit={selectedUnit}
                />
              </div>
            </section>

            {/* SECTION B: SILVER & PLATINUM BENCHMARKS */}
            <section aria-labelledby="indian-silver-platinum-heading" className="space-y-4">
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FFF8ED] border border-[#C18A32]/35">
                <div className="w-9 h-9 rounded-xl bg-[#4A101B] text-[#D8A84E] flex items-center justify-center flex-shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="indian-silver-platinum-heading"
                    className="font-serif text-lg sm:text-xl font-bold text-[#4A101B]"
                  >
                    Silver &amp; Platinum — Indian Benchmarks
                  </h2>
                  <p className="text-xs text-[#65564E]">
                    IBJA Silver 999 &amp; Platinum wholesale / retail indicative rates
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <RateCard
                  rate={indianSilverWholesale}
                  label="Silver 999 (Fine)"
                  subtitle="IBJA wholesale silver benchmark"
                  badgeCode="Ag"
                  variant="silver"
                  unit={selectedUnit}
                />
                <RateCard
                  rate={indianPt999Wholesale}
                  label="Platinum Pt999"
                  subtitle="IBJA wholesale platinum"
                  badgeCode="Pt"
                  variant="platinum"
                  unit={selectedUnit}
                />
                <RateCard
                  rate={indianPt950Retail}
                  label="Platinum Pt950 (Retail)"
                  subtitle="95% purity × Pt999 benchmark"
                  badgeCode="950"
                  variant="platinum"
                  unit={selectedUnit}
                />
              </div>
            </section>

            {/* SECTION C: INTERNATIONAL LIVE SPOT RATES */}
            <section aria-labelledby="international-rates-heading" className="space-y-4">
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FFF8ED] border border-[#C18A32]/35">
                <div className="w-9 h-9 rounded-xl bg-[#1A5C2E] text-white flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="international-rates-heading"
                    className="font-serif text-lg sm:text-xl font-bold text-[#4A101B]"
                  >
                    International Live Spot Rates
                  </h2>
                  <p className="text-xs text-[#65564E]">
                    Global bullion spot market converted to Indian Rupees (INR)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <InternationalSpotCard
                  metal={intlGold}
                  title="Gold (XAU)"
                  badgeCode="XAU"
                  variant="gold"
                  unitNote="Global spot price in INR"
                />
                <InternationalSpotCard
                  metal={intlSilver}
                  title="Silver (XAG)"
                  badgeCode="XAG"
                  variant="silver"
                  unitNote="Global spot price in INR"
                />
                <InternationalSpotCard
                  metal={intlPlatinum}
                  title="Platinum (XPT)"
                  badgeCode="XPT"
                  variant="platinum"
                  unitNote="Global spot price in INR"
                />
              </div>
            </section>

            {/* CTA BANNER TO CALCULATORS */}
            <section className="bg-gradient-to-r from-[#4A101B] via-[#650D1B] to-[#4A101B] rounded-3xl border-2 border-[#C18A32]/50 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-lg text-[#FFF8ED]">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#D8A84E]">
                  Plan Your Purchase
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                  Want to Calculate Jewellery Price with Today&apos;s Rate?
                </h3>
                <p className="text-xs sm:text-sm text-[#F5EBDD]/85 max-w-xl">
                  Use our Price Calculator to estimate net gold value, making charges, 3% GST, and wedding jewellery budget automatically synced with today&apos;s live IBJA rate.
                </p>
              </div>
              <Link
                href="/calculators"
                className="inline-flex items-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] font-bold text-sm px-6 py-3 rounded-full shadow-md transition-colors flex-shrink-0"
              >
                <Calculator className="w-4 h-4" />
                <span>Open Price Calculators</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>

            {/* DISCLAIMER */}
            <div className="bg-[#FFF8ED] rounded-2xl border border-[#C18A32]/30 p-4 text-xs text-[#65564E] leading-relaxed">
              <strong className="text-[#4A101B]">Note:</strong> Rates shown are indicative bullion benchmarks (sourced via IBJA / snapdata.dev and Gold-API.com) and exclude making charges, stone charges, and 3% GST. Actual retail billing rates may vary slightly by city and design.
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
