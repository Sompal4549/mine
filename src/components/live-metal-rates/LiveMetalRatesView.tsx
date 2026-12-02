"use client"

import { useEffect, useState, useCallback } from "react"
import { RefreshCw, Clock, TrendingUp, AlertTriangle, Activity, ChevronDown } from "lucide-react"

interface IndianRate {
  purity: string
  instrument_id: string
  value: number | null
  original_value: number | null
  original_unit: string
  status: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING"
  is_trading_day: boolean
  date: string
  am_pm: "AM" | "PM" | null
  source: string
  timestamp: string
  currency: string
  unit: string
}

interface InternationalRate {
  metal: string
  symbol: string
  pricePerOunceInr: number | null
  pricePerGramInr: number | null
  pricePerTenGramsInr: number | null
  pricePerKgInr: number | null
  purityRates: {
    "24k": number | null
    "22k": number | null
    "18k": number | null
    "14k": number | null
  } | null
  unit: string
  currency: string
  lastUpdated: string
  provider: string
  status: "LIVE" | "DELAYED" | "STALE" | "UNAVAILABLE"
  message?: string
}

interface RatesResponse {
  indianRates: IndianRate[]
  internationalRates: InternationalRate[]
  lastUpdated: string
  indianStatus: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING"
  provider: string
}

const INDIAN_STATUS_CONFIG: Record<string, { 
  label: string; 
  color: string; 
  bgColor: string; 
  borderColor: string; 
  dotColor: string;
  iconBg: string;
}> = {
  FINAL: { 
    label: "FINAL", 
    color: "text-[#1A5C2E]", 
    bgColor: "bg-[#E8F5E9]", 
    borderColor: "border-[#C8E6C9]", 
    dotColor: "bg-[#2E7D32]",
    iconBg: "bg-[#E8F5E9]"
  },
  PROVISIONAL: { 
    label: "PROVISIONAL", 
    color: "text-[#C18A32]", 
    bgColor: "bg-[#FFF8E1]", 
    borderColor: "border-[#FFECB3]", 
    dotColor: "bg-[#C18A32]",
    iconBg: "bg-[#FFF8E1]"
  },
  ESTIMATED: { 
    label: "ESTIMATED", 
    color: "text-[#E65100]", 
    bgColor: "bg-[#FFF3E0]", 
    borderColor: "border-[#FFE0B2]", 
    dotColor: "bg-[#E65100]",
    iconBg: "bg-[#FFF3E0]"
  },
  MISSING: { 
    label: "UNAVAILABLE", 
    color: "text-[#C62828]", 
    bgColor: "bg-[#FBE9E7]", 
    borderColor: "border-[#FFCCBC]", 
    dotColor: "bg-[#C62828]",
    iconBg: "bg-[#FBE9E7]"
  },
}

const INTERNATIONAL_STATUS_CONFIG: Record<string, { 
  label: string; 
  color: string; 
  bgColor: string; 
  borderColor: string; 
  dotColor: string;
  iconBg: string;
}> = {
  LIVE: { 
    label: "LIVE", 
    color: "text-[#1A5C2E]", 
    bgColor: "bg-[#E8F5E9]", 
    borderColor: "border-[#C8E6C9]", 
    dotColor: "bg-[#2E7D32]",
    iconBg: "bg-[#E8F5E9]"
  },
  DELAYED: { 
    label: "DELAYED", 
    color: "text-[#C18A32]", 
    bgColor: "bg-[#FFF8E1]", 
    borderColor: "border-[#FFECB3]", 
    dotColor: "bg-[#C18A32]",
    iconBg: "bg-[#FFF8E1]"
  },
  STALE: { 
    label: "STALE", 
    color: "text-[#E65100]", 
    bgColor: "bg-[#FFF3E0]", 
    borderColor: "border-[#FFE0B2]", 
    dotColor: "bg-[#E65100]",
    iconBg: "bg-[#FFF3E0]"
  },
  UNAVAILABLE: { 
    label: "UNAVAILABLE", 
    color: "text-[#C62828]", 
    bgColor: "bg-[#FBE9E7]", 
    borderColor: "border-[#FFCCBC]", 
    dotColor: "bg-[#C62828]",
    iconBg: "bg-[#FBE9E7]"
  },
}

function formatINR(value: number | null): string {
  if (value === null || value === undefined) return "—"
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(value)
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

function formatTime(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, day: "2-digit", month: "short" })
}

// Metal icons as inline SVGs matching screenshot
function MetalIcon({ metal, size = 36 }: { metal: "gold" | "silver" | "platinum"; size?: number }) {
  const w = size
  const h = size
  if (metal === "gold") {
    return (
      <svg width={w} height={h} viewBox="0 0 24 24" fill="none" stroke="#D8A84E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2" ry="2" />
        <path d="M2 6h20v12H2z" />
        <rect x="6" y="10" width="4" height="4" />
        <rect x="14" y="10" width="4" height="4" />
        <rect x="6" y="16" width="4" height="4" />
        <rect x="14" y="16" width="4" height="4" />
      </svg>
    )
  }
  if (metal === "silver") {
    return (
      <svg width={w} height={h} viewBox="0 0 24 24" fill="none" stroke="#C0C0C0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2" ry="2" />
        <rect x="6" y="10" width="4" height="4" />
        <rect x="14" y="10" width="4" height="4" />
        <rect x="6" y="16" width="4" height="4" />
        <rect x="14" y="16" width="4" height="4" />
      </svg>
    )
  }
  return (
    <svg width={w} height={h} viewBox="0 0 24 24" fill="none" stroke="#B0B7C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2" ry="2" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  )
}

function getRateValueByUnit(rate: IndianRate | undefined, unit: "1g" | "10g" | "1kg"): number | null {
  if (!rate || rate.value === null) return null
  if (unit === "10g") return rate.value * 10
  if (unit === "1kg") return rate.value * 1000
  return rate.value
}

function getRateUnitLabel(unit: "1g" | "10g" | "1kg"): string {
  if (unit === "10g") return "per 10g"
  if (unit === "1kg") return "per kg"
  return "per gram"
}

function getOriginalLine(rate: IndianRate | undefined, unit: "1g" | "10g" | "1kg"): string | null {
  if (!rate || rate.original_value === null) return null
  const mult = unit === "10g" ? 10 : unit === "1kg" ? 1000 : 1
  return formatINR(rate.original_value * mult) + " / " + rate.original_unit
}

function SourceBadge({ source }: { source: string }) {
  const isIBJA = source.toLowerCase().includes("ibja")
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider whitespace-nowrap ${
      isIBJA ? "bg-[#E8F5E9] text-[#1A5C2E] border border-[#C8E6C9]" : "bg-[#FFF8E1] text-[#C18A32] border border-[#FFECB3]"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isIBJA ? "bg-[#2E7D32]" : "bg-[#C18A32]"}`} />
      {isIBJA ? "IBJA" : "Goodreturns"}
    </span>
  )
}

function IBJAWholesaleCard({ 
  rate, 
  label, 
  subtitle, 
  showOriginal = false,
  isPrimary = false,
  unit: unitProp = "1g"
}: { 
  rate: IndianRate | undefined
  label: string
  subtitle: string
  showOriginal?: boolean
  isPrimary?: boolean
  unit?: "1g" | "10g" | "1kg"
}) {
  if (!rate) return null
  const status = INDIAN_STATUS_CONFIG[rate.status] || INDIAN_STATUS_CONFIG["MISSING"]
  const displayValue = getRateValueByUnit(rate, unitProp)
  const displayUnit = getRateUnitLabel(unitProp)
  const isAvailable = rate.value !== null
  const originalLine = showOriginal && rate.original_value !== null ? getOriginalLine(rate, unitProp) : null

  return (
    <article className={`group relative bg-white rounded-xl border border-[#E8E0D8] ${isPrimary ? "border-[#D8A84E]/50" : ""} p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]`}>
      <div className="flex items-center justify-between mb-2">
        <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] flex items-center justify-center border border-[#E8E0D8]">
          <MetalIcon metal="gold" size={20} />
        </div>
        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${status.borderColor} ${status.bgColor} ${status.iconBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.dotColor} ${rate.status === "PROVISIONAL" ? "animate-pulse" : ""}`} />
          <span className={`text-[9px] font-bold ${status.color} uppercase tracking-wide`}>{status.label}</span>
        </div>
      </div>

      <h3 className="font-serif text-base font-bold text-[#4A101B] tracking-tight mb-1">{label}</h3>
      <p className="text-[10px] text-[#6B5B50] font-medium mb-3">{subtitle}</p>

      {isAvailable && displayValue !== null ? (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <div className="min-w-0">
              <p className="font-serif text-3xl font-bold text-[#650D1B] leading-tight tracking-tight tabular-nums">₹{formatINR(displayValue)}</p>
              <p className="text-[10px] text-[#6B5B50] font-medium">{displayUnit}</p>
            </div>
          </div>
          {originalLine && (
            <div className="pt-1 border-t border-[#F0EAE0]">
              <span className="text-[10px] text-[#6B5B50]">{originalLine}</span>
            </div>
          )}
          {rate.am_pm && (
            <div className="mt-1 flex items-center gap-1 text-[10px] text-[#6B5B50]">
              <Clock className="w-3 h-3" />
              <span>{rate.am_pm} Session</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-4 text-center">
          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${status.iconBg} mb-2`}>
            <AlertTriangle className={`w-6 h-6 ${status.dotColor}`} />
          </div>
          <p className="text-sm text-[#6B5B50] font-medium">{rate.status === "MISSING" ? "Rate not available" : "Trading day closed"}</p>
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-[#F0EAE0] flex items-center gap-2 text-[10px] text-[#6B5B50]">
        <Clock className="w-3 h-3 text-[#C18A32]" />
        <span className="font-medium truncate">{rate.date ? formatDate(rate.date) : "N/A"}</span>
        <span className="w-px h-3 bg-[#E8E0D8]" />
        <SourceBadge source={rate.source} />
      </div>
    </article>
  )
}

function RetailIndicativeCard({ 
  rate, 
  label, 
  subtitle,
  unit: unitProp = "1g"
}: { 
  rate: IndianRate | undefined
  label: string
  subtitle: string
  unit?: "1g" | "10g" | "1kg"
}) {
  if (!rate) return null
  const status = INDIAN_STATUS_CONFIG[rate.status] || INDIAN_STATUS_CONFIG["MISSING"]
  const displayValue = getRateValueByUnit(rate, unitProp)
  const displayUnit = getRateUnitLabel(unitProp)
  const isAvailable = rate.value !== null

  return (
    <article className={`group relative bg-white rounded-xl border border-[#E8E0D8] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]`}>
      <div className="flex items-center justify-between mb-2">
        <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] flex items-center justify-center border border-[#E8E0D8]">
          <MetalIcon metal={rate.purity.includes("Platinum") ? "platinum" : "silver"} size={20} />
        </div>
        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${status.borderColor} ${status.bgColor} ${status.iconBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.dotColor} ${rate.status === "FINAL" ? "animate-pulse" : ""}`} />
          <span className={`text-[9px] font-bold ${status.color} uppercase tracking-wide`}>{status.label}</span>
        </div>
      </div>

      <h3 className="font-serif text-base font-bold text-[#4A101B] tracking-tight mb-1">{label}</h3>
      <p className="text-[10px] text-[#6B5B50] font-medium mb-3">{subtitle}</p>

      {isAvailable && displayValue !== null ? (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <div className="min-w-0">
              <p className="font-serif text-3xl font-bold text-[#650D1B] leading-tight tracking-tight tabular-nums">₹{formatINR(displayValue)}</p>
              <p className="text-[10px] text-[#6B5B50] font-medium">{displayUnit}</p>
            </div>
          </div>
          {rate.am_pm && (
            <div className="mt-1 flex items-center gap-1 text-[10px] text-[#6B5B50]">
              <Clock className="w-3 h-3" />
              <span>{rate.am_pm} Session</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-4 text-center">
          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${status.iconBg} mb-2`}>
            <AlertTriangle className={`w-6 h-6 ${status.dotColor}`} />
          </div>
          <p className="text-sm text-[#6B5B50] font-medium">{rate.status === "MISSING" ? "Rate not available" : "Trading day closed"}</p>
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-[#F0EAE0] flex items-center gap-2 text-[10px] text-[#6B5B50]">
        <Clock className="w-3 h-3 text-[#C18A32]" />
        <span className="font-medium truncate">{rate.date ? formatDate(rate.date) : "N/A"}</span>
        <span className="w-px h-3 bg-[#E8E0D8]" />
        <SourceBadge source={rate.source} />
      </div>
    </article>
  )
}

function InternationalSpotCard({ 
  metal, 
  title, 
  unitNote 
}: { 
  metal: InternationalRate | undefined
  title: string
  unitNote: string
}) {
  if (!metal) return null
  const status = INTERNATIONAL_STATUS_CONFIG[metal.status] || INTERNATIONAL_STATUS_CONFIG["UNAVAILABLE"]
  const isAvailable = metal.pricePerGramInr !== null || metal.pricePerOunceInr !== null || metal.pricePerKgInr !== null

  return (
    <article className={`group relative bg-white rounded-xl border border-[#E8E0D8] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]`}>
      <div className="flex items-center justify-between mb-2">
        <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] flex items-center justify-center border border-[#E8E0D8]">
          <MetalIcon metal={title.startsWith("Gold") ? "gold" : title.startsWith("Silver") ? "silver" : "platinum"} size={20} />
        </div>
        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${status.borderColor} ${status.bgColor} ${status.iconBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.dotColor} ${metal.status === "LIVE" ? "animate-pulse" : ""}`} />
          <span className={`text-[9px] font-bold ${status.color} uppercase tracking-wide`}>{status.label}</span>
        </div>
      </div>

      <h3 className="font-serif text-base font-bold text-[#4A101B] tracking-tight mb-1">{title}</h3>
      <p className="text-[10px] text-[#6B5B50] font-medium mb-3">{unitNote}</p>

      {isAvailable ? (
        <div className="space-y-1.5">
          {metal.pricePerGramInr !== null && (
            <div className="flex items-center justify-between px-1 py-1 rounded-lg bg-[#FAF8F5] border border-[#F0EAE0]">
              <span className="text-[10px] text-[#6B5B50] font-medium">Per Gram</span>
              <span className="font-serif text-lg font-bold text-[#650D1B] tabular-nums">₹{formatINR(metal.pricePerGramInr)}</span>
            </div>
          )}
          {metal.pricePerOunceInr !== null && (
            <div className="flex items-center justify-between px-1 py-1 rounded-lg bg-[#FAF8F5] border border-[#F0EAE0]">
              <span className="text-[10px] text-[#6B5B50] font-medium">Per Troy Ounce</span>
              <span className="font-serif text-base font-bold text-[#4A101B] tabular-nums">₹{formatINR(metal.pricePerOunceInr)}</span>
            </div>
          )}
          {metal.pricePerKgInr !== null && (
            <div className="flex items-center justify-between px-1 py-1 rounded-lg bg-[#FAF8F5] border border-[#F0EAE0]">
              <span className="text-[10px] text-[#6B5B50] font-medium">Per kg</span>
              <span className="font-medium text-[#4A101B] tabular-nums">₹{formatINR(metal.pricePerKgInr)}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-4 text-center">
          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${status.iconBg} mb-2`}>
            <AlertTriangle className={`w-6 h-6 ${status.dotColor}`} />
          </div>
          <p className="text-sm text-[#6B5B50] font-medium">{metal.message || "Rate unavailable"}</p>
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-[#F0EAE0] flex items-center gap-2 text-[10px] text-[#6B5B50]">
        <Clock className="w-3 h-3 text-[#C18A32]" />
        <span className="font-medium">{metal.lastUpdated ? formatTime(metal.lastUpdated) : "N/A"}</span>
        <span className="w-px h-3 bg-[#E8E0D8]" />
        <span className="truncate max-w-[160px]">{metal.provider}</span>
      </div>
    </article>
  )
}

function RateCardSkeleton() {
  return (
    <article className="bg-white rounded-xl border border-[#E8E0D8] p-4 animate-pulse">
      <div className="h-3 bg-[#F5F0E8] rounded w-3/4 mb-2" />
      <div className="h-3 bg-[#F5F0E8] rounded w-1/2 mb-3" />
      <div className="h-10 bg-[#F5F0E8] rounded w-1/2 mb-3" />
      <div className="h-4 bg-[#F5F0E8] rounded w-1/3" />
      <div className="mt-2 pt-2 border-t border-[#F0EAE0] space-y-1">
        <div className="h-3 bg-[#F5F0E8] rounded w-1/2" />
        <div className="h-3 bg-[#F5F0E8] rounded w-1/3" />
      </div>
    </article>
  )
}

function SectionHeader({ 
  id, 
  title, 
  subtitle, 
  icon: Icon, 
  iconBg, 
  iconColor,
  borderColor 
}: { 
  id?: string
  title: string
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  iconBg: string
  iconColor: string
  borderColor: string
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 mb-4 rounded-xl ${iconBg} border ${borderColor}`}>
      <Icon className={`w-5 h-5 ${iconColor}`} />
      <div>
        <h2 id={id} className="font-serif text-lg font-bold text-[#4A101B] tracking-tight">{title}</h2>
        <p className="text-[10px] text-[#6B5B50] mt-0.5">{subtitle}</p>
      </div>
    </div>
  )
}

function UnitSelector({ value, onChange }: { value: "1g" | "10g" | "1kg"; onChange: (unit: "1g" | "10g" | "1kg") => void }) {
  const units: { value: "1g" | "10g" | "1kg"; label: string }[] = [
    { value: "1g", label: "1 Gram" },
    { value: "10g", label: "10 Grams" },
    { value: "1kg", label: "1 kg" },
  ]
  return (
    <div className="relative flex-shrink-0 ml-2">
      <span className="text-[10px] text-[#6B5B50] font-medium mr-2">Unit:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as "1g" | "10g" | "1kg")}
        className="appearance-none bg-white border border-[#E8E0D8] rounded-lg text-xs font-semibold text-[#4A101B] px-3 py-1.5 pr-7 focus:outline-none focus:border-[#D8A84E] transition-colors cursor-pointer"
        aria-label="Select metal unit"
      >
        {units.map((u) => (
          <option key={u.value} value={u.value} className="text-[#4A101B]">
            {u.label}
          </option>
        ))}
      </select>
      <ChevronDown className="w-3.5 h-3.5 text-[#650D1B] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  )
}

function LoadingSkeletons() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Indian Metal Rates"
        subtitle="IBJA Benchmark & Retail Rates"
        icon={Activity}
        iconBg="bg-[#FFF8E1]"
        iconColor="text-[#C18A32]"
        borderColor="border-[#FFECB3]"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <RateCardSkeleton key={i} />
        ))}
      </div>
      <SectionHeader
        title="International Live Spot Rates"
        subtitle="Global bullion prices converted to INR"
        icon={TrendingUp}
        iconBg="bg-[#E8F5E9]"
        iconColor="text-[#2E7D32]"
        borderColor="border-[#C8E6C9]"
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <RateCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

function IndianRatesSection({ rates, unit }: { rates: RatesResponse; unit: "1g" | "10g" | "1kg" }) {
  const findIndianRate = (purity: string) => rates.indianRates.find((r) => r.purity === purity)

  const indianGold24k = findIndianRate("24K")
  const indianGold22k = findIndianRate("22K")
  const indianGold18k = findIndianRate("18K")
  const indianGold14k = findIndianRate("14K")
  const indianPt999Wholesale = findIndianRate("Pt999 (IBJA Wholesale)")
  const indianPt999Retail = findIndianRate("Pt999 (Retail)")
  const indianPt950Retail = findIndianRate("Pt950 (Retail)")
  const indianSilverRetail = findIndianRate("Silver 999 (Retail)")

  return (
    <section aria-labelledby="indian-rates-heading" className="space-y-4">
      <SectionHeader
        id="indian-rates-heading"
        title="Indian Metal Rates"
        subtitle="IBJA Benchmark & Retail Rates"
        icon={Activity}
        iconBg="bg-[#FFF8E1]"
        iconColor="text-[#C18A32]"
        borderColor="border-[#FFECB3]"
      />

      <div className="space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-[#650D1B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <span className="w-5 h-px bg-[#D8A84E]" />
            <span>Gold — IBJA Wholesale Benchmark</span>
            <span className="w-5 h-px bg-[#D8A84E]" />
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <IBJAWholesaleCard rate={indianGold24k} label="24K Gold (999)" subtitle="IBJA wholesale benchmark" showOriginal isPrimary unit={unit} />
            <IBJAWholesaleCard rate={indianGold22k} label="22K Gold (916)" subtitle="IBJA wholesale benchmark" showOriginal unit={unit} />
            <IBJAWholesaleCard rate={indianGold18k} label="18K Gold (750)" subtitle="IBJA wholesale benchmark" showOriginal unit={unit} />
            <IBJAWholesaleCard rate={indianGold14k} label="14K Gold (585)" subtitle="IBJA wholesale benchmark" showOriginal unit={unit} />
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-[#650D1B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <span className="w-5 h-px bg-[#D8A84E]" />
            <span>Retail-Indicative Rates — Goodreturns India</span>
            <span className="w-5 h-px bg-[#D8A84E]" />
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <RetailIndicativeCard rate={indianSilverRetail} label="Silver 999 (Retail)" subtitle="Goodreturns retail-indicative" unit={unit} />
            <RetailIndicativeCard rate={indianPt999Retail} label="Platinum Pt999 (Retail)" subtitle="Goodreturns retail-indicative" unit={unit} />
            <RetailIndicativeCard 
              rate={indianPt950Retail} 
              label="Platinum Pt950 (Retail)" 
              subtitle="95% purity × Pt999 rate" 
              unit={unit}
            />
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-[#650D1B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <span className="w-5 h-px bg-[#D8A84E]" />
            <span>Platinum — IBJA Wholesale Benchmark</span>
            <span className="w-5 h-px bg-[#D8A84E]" />
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <IBJAWholesaleCard rate={indianPt999Wholesale} label="Platinum Pt999 (IBJA Wholesale)" subtitle="IBJA wholesale benchmark" showOriginal unit={unit} />
          </div>
        </div>
      </div>

      <div className="bg-[#FDFBF6] rounded-xl p-4 border border-[#F0EAE0]">
        <p className="text-[10px] text-[#6B5B50] leading-relaxed">
          <strong className="text-[#4A101B]">Rate sources:</strong> Gold &amp; Platinum wholesale — IBJA official daily benchmark | Silver &amp; Platinum retail — Goodreturns India.
        </p>
        <p className="text-[10px] text-[#6B5B50] mt-1.5">
          Rates shown without GST and making charges. Actual retail price varies by city and store.
        </p>
      </div>
    </section>
  )
}

function InternationalRatesSection({ rates }: { rates: RatesResponse }) {
  const intlGold = rates.internationalRates.find((r) => r.symbol === "XAU")
  const intlSilver = rates.internationalRates.find((r) => r.symbol === "XAG")
  const intlPlatinum = rates.internationalRates.find((r) => r.symbol === "XPT")

  return (
    <section aria-labelledby="international-rates-heading" className="space-y-4">
      <SectionHeader
        id="international-rates-heading"
        title="International Live Spot Rates"
        subtitle="Global bullion prices converted to INR"
        icon={TrendingUp}
        iconBg="bg-[#E8F5E9]"
        iconColor="text-[#2E7D32]"
        borderColor="border-[#C8E6C9]"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <InternationalSpotCard metal={intlGold} title="Gold (XAU)" unitNote="Per gram, troy ounce &amp; kilogram" />
        <InternationalSpotCard metal={intlSilver} title="Silver (XAG)" unitNote="Per troy ounce &amp; kilogram" />
        <InternationalSpotCard metal={intlPlatinum} title="Platinum (XPT)" unitNote="Per gram, troy ounce &amp; kilogram" />
      </div>

      <div className="bg-[#FDFBF6] rounded-xl p-4 border border-[#F0EAE0] mt-4">
        <div className="flex items-center gap-2 text-[10px] text-[#6B5B50]">
          <Clock className="w-3 h-3 text-[#C18A32]" />
          <span className="font-medium">Last updated: {intlGold?.lastUpdated ? formatTime(intlGold.lastUpdated) : "N/A"}</span>
          <span className="w-px h-3 bg-[#E8E0D8]" />
          <span className="truncate max-w-[200px]">Source: {intlGold?.provider || "Gold-API.com"}</span>
        </div>
      </div>
    </section>
  )
}

function DisclaimerSection() {
  return (
    <div className="bg-[#FDFBF6] rounded-xl border border-[#F0EAE0] p-4 mt-4">
      <p className="text-[10px] text-[#6B5B50] leading-relaxed">
        <strong className="text-[#4A101B]">Note:</strong> Rates are indicative benchmarks and do not include GST and making charges. Sources: IBJA (Gold/Platinum) and Goodreturns India (Silver).
      </p>
    </div>
  )
}

export default function LiveMetalRatesView() {
  const [rates, setRates] = useState<RatesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedUnit, setSelectedUnit] = useState<"1g" | "10g" | "1kg">("1g")

  const fetchRates = useCallback(async () => {
    try {
      const res = await fetch("/api/metal-rates", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed to fetch rates")
      const data = await res.json()
      setRates(data)
      setError(null)
    } catch {
      setError("Unable to fetch metal rates. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRates()
    const interval = setInterval(fetchRates, 30000)
    return () => clearInterval(interval)
  }, [fetchRates])

  return (
    <div className="w-full min-h-screen bg-[#FAFAF9] font-['Inter']">
      <header className="bg-white border-b border-[#E8E0D8] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="w-full sm:w-auto">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#650D1B] uppercase tracking-wider mb-2">
                <span className="h-px w-6 bg-[#650D1B]" />
                <span>MARKET DATA</span>
                <span className="h-px w-6 bg-[#650D1B]" />
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A101B] tracking-tight">Live Metal Rates</h1>
              <p className="text-sm text-[#6B5B50] mt-1 max-w-2xl">
                Indian benchmark (IBJA wholesale) · Retail-indicative (Goodreturns) · International spot (Gold-API.com)
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {rates && (
                <div className="hidden sm:inline-flex items-center gap-1.5 text-[10px] text-[#6B5B50] px-3 py-1.5 rounded-full bg-[#F5F0E8] border border-[#E8E0D8]">
                  <Activity className="w-3.5 h-3.5 text-[#C18A32]" />
                  <span>Last synced: {formatTime(rates.lastUpdated)}</span>
                </div>
              )}
              <UnitSelector value={selectedUnit} onChange={setSelectedUnit} />
              <button
                onClick={fetchRates}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-[#650D1B] hover:bg-[#4A101B] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                aria-label="Refresh metal rates"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                {loading ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {error && (
          <div className="mb-6 bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex items-center gap-3" role="alert">
            <AlertTriangle className="w-5 h-5 text-[#EF4444] flex-shrink-0" />
            <p className="text-sm text-[#B91C1C]">{error}</p>
          </div>
        )}

        {loading && !rates ? (
          <LoadingSkeletons />
        ) : rates ? (
          <div className="space-y-8">
            <IndianRatesSection rates={rates} unit={selectedUnit} />
            <InternationalRatesSection rates={rates} />
            <DisclaimerSection />
          </div>
        ) : null}
      </main>
    </div>
  )
}