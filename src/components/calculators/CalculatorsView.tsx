"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Calculator,
  Scale,
  Diamond,
  LayoutDashboard,
  Sparkles,
  Target,
  Gift,
  ArrowRightLeft,
  RefreshCw,
  MessageCircle,
  Phone,
  ChevronDown,
  Check,
} from "lucide-react";

const EXPERT_NUMBERS = [
  { raw: "9899802818", display: "+91 98998 02818" },
  { raw: "8595355297", display: "+91 85953 55297" },
  { raw: "7678221037", display: "+91 76782 21037" },
];

function ExpertAdviceCard({ message }: { message: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#4A101B] via-[#650D1B] to-[#4A101B] text-[#FFF8ED] border border-[#C18A32]/50 p-4 sm:p-5 space-y-3 shadow-md">
      <div className="space-y-3">
        <div>
          <p className="text-sm text-[#D8A84E] font-bold uppercase tracking-wider">
            Free Jewellery Consultation
          </p>
          <p className="text-xs text-[#F5EBDD]/85 mt-0.5">
            Speak directly with our master karigars for exact weight, design &amp; best price, or send us your query.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-sm sm:text-base font-bold px-4 py-2.5 rounded-full transition-colors shadow-sm"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Get Free Expert Advice</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>

          <Link
            href="/contact#contact-form"
            className="inline-flex items-center justify-center gap-2 border border-[#D8A84E]/70 hover:bg-[#D8A84E]/15 text-[#FFF8ED] text-sm sm:text-base font-bold px-4 py-2.5 rounded-full transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#D8A84E]" />
            <span>Have a Query?</span>
          </Link>
        </div>
      </div>

      {open && (
        <div className="pt-3 border-t border-white/15 grid grid-cols-1 gap-2.5">
          {EXPERT_NUMBERS.map((num) => (
            <div
              key={num.raw}
              className="flex flex-wrap items-center justify-between gap-2 bg-black/20 border border-white/10 rounded-xl px-3.5 py-2.5"
            >
              <span className="font-serif text-sm font-bold text-[#FFF8ED] tabular-nums">
                {num.display}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:+91${num.raw}`}
                  className="inline-flex items-center gap-1.5 bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
                >
                  <Phone className="w-3 h-3" />
                  <span>Call</span>
                </a>
                <a
                  href={`https://wa.me/91${num.raw}?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const GST_RATE = 0.03;

const PURITY_INFO: Record<
  "24K" | "22K" | "20K" | "18K" | "14K",
  { factor: number; hallmark: string; label: string }
> = {
  "24K": { factor: 0.999, hallmark: "999", label: "24K (99.9%)" },
  "22K": { factor: 0.916, hallmark: "916", label: "22K (91.6%)" },
  "20K": { factor: 0.833, hallmark: "833", label: "20K (83.3%)" },
  "18K": { factor: 0.75, hallmark: "750", label: "18K (75.0%)" },
  "14K": { factor: 0.585, hallmark: "585", label: "14K (58.5%)" },
};

type PurityKey = keyof typeof PURITY_INFO;
type MetalType = "gold" | "silver" | "platinum";
type ReferenceRate = { instrument_id: string; value: number; date: string; status: string };
const instruments = { gold: "XAU.24K.INR.G", silver: "XAG.999.INR.G", platinum: "XPT.999.INR.G" };
const sampleRates = { gold: 12535, silver: 115, platinum: 3200 };
type CalculatorTab = "gold" | "jewellery" | "wedding" | "purity";

const SILVER_PURITY: Record<"999" | "925", { factor: number; label: string }> = {
  "999": { factor: 0.999, label: "999 Fine Silver" },
  "925": { factor: 0.925, label: "925 Sterling Silver" },
};

const PLATINUM_PURITY: Record<"Pt999" | "Pt950", { factor: number; label: string }> = {
  Pt999: { factor: 0.999, label: "Pt999 Pure" },
  Pt950: { factor: 0.95, label: "Pt950 Jewellery" },
};

const WEDDING_ITEM_META: Record<string, { label: string; weight: number; desc: string }> = {
  necklace: { label: "Bridal Necklace / Haar", weight: 0.35, desc: "Centerpiece choker or rani haar" },
  bangles: { label: "Bangles / Kadas", weight: 0.2, desc: "Pair of gold kadas or chooda" },
  earrings: { label: "Jhumkas / Earrings", weight: 0.15, desc: "Matching bridal earrings" },
  rings: { label: "Rings", weight: 0.15, desc: "Engagement & wedding rings" },
  maangtikka: { label: "Maang Tikka", weight: 0.05, desc: "Traditional forehead ornament" },
  chain: { label: "Gold Chain", weight: 0.05, desc: "Daily wear or mangalsutra chain" },
  pendant: { label: "Pendant Set", weight: 0.05, desc: "Delicate matching pendant" },
};

function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatDecimal(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export default function CalculatorsView() {
  const [activeTab, setActiveTab] = useState<CalculatorTab>("gold");
  const [selectedMetal, setSelectedMetal] = useState<MetalType>("gold");

  const [rates, setRates] = useState<ReferenceRate[]>([]);
  const [rateLoading, setRateLoading] = useState(true);
  const [overrides, setOverrides] = useState<Partial<Record<MetalType, number>>>({});
  const rateMetal = activeTab === "wedding" ? "gold" : selectedMetal;
  const reference = (metal: MetalType) => rates.find(rate => rate.instrument_id === instruments[metal]);
  const currentRate = (metal: MetalType) => overrides[metal] ?? reference(metal)?.value ?? sampleRates[metal];
  const goldRate = currentRate("gold");
  const silverRate = currentRate("silver");
  const platinumRate = currentRate("platinum");
  const manual = overrides[rateMetal] !== undefined;
  const benchmark = reference(rateMetal);

  const [goldWeight, setGoldWeight] = useState(10);
  const [goldPurity, setGoldPurity] = useState<PurityKey>("22K");
  const [silverPurity, setSilverPurity] = useState<"999" | "925">("925");
  const [platinumPurity, setPlatinumPurity] = useState<"Pt999" | "Pt950">("Pt950");

  // Jewellery Price Calculator state
  const [makingChargeType, setMakingChargeType] = useState<"percent" | "perGram">("percent");
  const [makingChargeValue, setMakingChargeValue] = useState<number>(8);
  const [stoneValue, setStoneValue] = useState<number>(0);
  const [stoneWeight, setStoneWeight] = useState<number>(0);
  const [stonePricePerCarat, setStonePricePerCarat] = useState<number>(0);

  // Wedding Budget Planner state
  const [weddingBudget, setWeddingBudget] = useState<number>(500000);
  const [weddingItems, setWeddingItems] = useState<Record<string, boolean>>({
    necklace: true,
    earrings: true,
    bangles: true,
    rings: true,
    maangtikka: false,
    chain: false,
    pendant: false,
  });

  // Purity Converter state
  const [convertFromPurity, setConvertFromPurity] = useState<PurityKey>("24K");
  const [convertFromWeight, setConvertFromWeight] = useState<number>(10);
  const [convertToPurity, setConvertToPurity] = useState<PurityKey>("22K");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let active = true;
    async function loadRates() {
      try {
        const res = await fetch("/api/metal-rates", { cache: "no-store", signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.indianRates)) {
          setRates(data.indianRates.filter((r: ReferenceRate) =>
            r && Number.isFinite(r.value) && r.value > 0 && r.status !== "MISSING"
          ));
        }
      } catch {
        if (active) setRates([]);
      } finally {
        clearTimeout(timeout);
        if (active) setRateLoading(false);
      }
    }
    loadRates();
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const activeMetalConfig = useMemo(() => {
    if (selectedMetal === "silver") {
      const info = SILVER_PURITY[silverPurity];
      return {
        name: "Silver",
        rate: silverRate,
        purityFactor: info.factor,
        rateFactor: silverPurity === "999" ? 1 : info.factor,
        purityLabel: info.label,
        purityCode: silverPurity,
      };
    }
    if (selectedMetal === "platinum") {
      const info = PLATINUM_PURITY[platinumPurity];
      return {
        name: "Platinum",
        rate: platinumRate,
        purityFactor: info.factor,
        rateFactor: platinumPurity === "Pt999" ? 1 : info.factor,
        purityLabel: info.label,
        purityCode: platinumPurity,
      };
    }
    const info = PURITY_INFO[goldPurity];
    return {
      name: "Gold",
      rate: goldRate,
      purityFactor: info.factor,
      rateFactor: goldPurity === "24K" ? 1 : info.factor,
      purityLabel: info.label,
      purityCode: goldPurity,
    };
  }, [selectedMetal, silverPurity, silverRate, platinumPurity, platinumRate, goldPurity, goldRate]);

  const rateNotice = manual
    ? "Manual rate · Your entry is used for this metal."
    : !benchmark
      ? rateLoading ? "Sample rate · Checking for updates…" : "Sample rate · Reference unavailable. Enter your own rate before relying on this estimate."
      : (rateMetal === "platinum"
        ? "Estimate · Gold-API.com spot + 5% assumed premium" + (platinumPurity === "Pt950" ? " × 95% purity" : "")
        : "Based on the IBJA " + (rateMetal === "gold" ? "24K gold" : "999 silver") + " benchmark")
        + (benchmark.date ? " · " + benchmark.date : "");

  // Selected carat/purity rate (in ₹/g) that updates automatically on metal or carat change
  const selectedCaratRate = useMemo(() => {
    return Math.round(activeMetalConfig.rate * activeMetalConfig.rateFactor * 100) / 100;
  }, [activeMetalConfig]);

  const handleSelectedCaratRateChange = (newCaratRate: number) => {
    const safeVal = Math.max(0, newCaratRate);
    const baseRate = activeMetalConfig.rateFactor > 0 ? safeVal / activeMetalConfig.rateFactor : safeVal;
    setOverrides(prev => ({ ...prev, [selectedMetal]: baseRate }));
  };

  // Metal Price Calculation (Gold / Silver / Platinum)
  const goldPriceResult = useMemo(() => {
    const pureGoldWeight = Math.max(0, goldWeight) * activeMetalConfig.purityFactor;
    const goldValue = Math.max(0, goldWeight) * selectedCaratRate;
    return {
      pureGoldWeight,
      goldValue: Math.round(goldValue),
      effectiveRatePerGram: selectedCaratRate,
    };
  }, [activeMetalConfig, goldWeight, selectedCaratRate]);

  // Jewellery Price Calculation (Gold / Silver / Platinum)
  const jewelleryPriceResult = useMemo(() => {
    const safeWeight = Math.max(0, goldWeight);
    const goldValue = safeWeight * selectedCaratRate;

    const makingCharges =
      makingChargeType === "percent"
        ? (goldValue * Math.max(0, makingChargeValue)) / 100
        : Math.max(0, makingChargeValue) * safeWeight;

    const stoneVal =
      stoneWeight > 0 && stonePricePerCarat > 0
        ? stoneWeight * stonePricePerCarat
        : Math.max(0, stoneValue);

    const subtotal = goldValue + makingCharges + stoneVal;
    const gst = subtotal * GST_RATE;
    const total = subtotal + gst;

    const safeTotal = total > 0 ? total : 1;
    return {
      goldValue: Math.round(goldValue),
      makingCharges: Math.round(makingCharges),
      stoneValue: Math.round(stoneVal),
      subtotal: Math.round(subtotal),
      gst: Math.round(gst),
      total: Math.round(total),
      pctGold: Math.round((goldValue / safeTotal) * 100),
      pctMaking: Math.round((makingCharges / safeTotal) * 100),
      pctStone: Math.round((stoneVal / safeTotal) * 100),
      pctGst: Math.round((gst / safeTotal) * 100),
    };
  }, [selectedCaratRate, goldWeight, makingChargeType, makingChargeValue, stoneValue, stoneWeight, stonePricePerCarat]);

  // Wedding Budget Allocation
  const weddingAllocation = useMemo(() => {
    const activeEntries = Object.entries(weddingItems).filter(([, enabled]) => enabled);
    const totalWeight = activeEntries.reduce(
      (sum, [key]) => sum + (WEDDING_ITEM_META[key]?.weight || 0),
      0
    );

    if (totalWeight === 0) return [];

    return activeEntries.map(([key]) => {
      const meta = WEDDING_ITEM_META[key];
      const share = meta.weight / totalWeight;
      const budget = Math.round(Math.max(0, weddingBudget) * share);
      const est22kGrams = goldRate > 0 ? budget / (goldRate * PURITY_INFO["22K"].factor * 1.11) : 0;
      return {
        key,
        label: meta.label,
        desc: meta.desc,
        sharePercent: Math.round(share * 100),
        budget,
        est22kGrams,
      };
    });
  }, [weddingBudget, weddingItems, goldRate]);

  // Purity Conversion
  const purityConversion = useMemo(() => {
    const fromFactor = PURITY_INFO[convertFromPurity].factor;
    const toFactor = PURITY_INFO[convertToPurity].factor;
    const pureGoldContent = Math.max(0, convertFromWeight) * fromFactor;
    const convertedWeight = toFactor > 0 ? pureGoldContent / toFactor : 0;
    return {
      pureGoldContent,
      convertedWeight,
    };
  }, [convertFromPurity, convertFromWeight, convertToPurity]);

  const handleSwapPurity = () => {
    setConvertFromPurity(convertToPurity);
    setConvertToPurity(convertFromPurity);
  };

  const tabs: {
    id: CalculatorTab;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "gold", label: "Gold Price", subtitle: "Raw gold value", icon: Calculator },
    { id: "jewellery", label: "Jewellery Price", subtitle: "With making & GST", icon: Diamond },
    { id: "wedding", label: "Wedding Budget", subtitle: "Bridal planner", icon: Gift },
    { id: "purity", label: "Purity Converter", subtitle: "24K / 22K / 18K", icon: Target },
  ];

  return (
    <div className="w-full text-[#241B19] bg-[#FAF4E8] pb-12">
      {/* 1. EDITORIAL HERITAGE HERO */}
      <section className="relative w-full bg-[#fcf1df] border-b border-[#e9dcc8] pt-8 sm:pt-10 pb-7 sm:pb-9 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl space-y-3 text-left">
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
                Transparency Tools &middot; Indicative prices
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#590f1e] leading-[1.06]">
                Jewellery Price Calculators
              </h1>

              <p className="text-[15px] text-[#58443b] leading-7 max-w-xl">
                Estimate gold, silver &amp; platinum value, complete jewellery billing with making charges &amp; 3% GST, wedding budget breakdown, and karat purity conversions.
              </p>
            </div>

            {activeTab !== "purity" && (
              <div className="rounded-xl border border-[#C18A32]/45 bg-[#FFF8ED] p-4 text-sm text-[#590f1e] lg:max-w-sm" aria-live="polite">
                <p className="font-semibold">
                  {activeTab === "wedding" ? "22K Gold" : activeMetalConfig.purityCode + " " + activeMetalConfig.name}
                  {" · ₹"}{formatDecimal(activeTab === "wedding" ? goldRate * PURITY_INFO["22K"].factor : selectedCaratRate)} / gram
                </p>
                <p className="mt-1">{manual ? "Manual rate" : !benchmark ? "Sample rate" : rateMetal === "platinum" ? "Platinum estimate" : "Benchmark-based rate"}</p>
                <Link href="/live-metal-rates" className="mt-2 inline-block underline">View metal rates</Link>
              </div>
            )}
          </div>

          {/* Interactive Tab Bar */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3" role="tablist" aria-label="Calculator tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 p-3 rounded-2xl border text-left transition-all ${
                    isActive
                      ? "bg-[#650D1B] border-[#C18A32] text-[#FFF8ED] shadow-md"
                      : "bg-[#FFF8ED] border-[#C18A32]/35 text-[#241B19] hover:border-[#C18A32] hover:bg-[#F5EBDD]"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isActive ? "bg-[#4A101B] text-[#D8A84E]" : "bg-[#F5EBDD] text-[#650D1B]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-base font-bold">
                      {tab.label}
                    </p>
                    <p
                      className={`hidden sm:block text-sm ${
                        isActive ? "text-[#F5EBDD]/80" : "text-[#65564E]"
                      }`}
                    >
                      {tab.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. CALCULATOR PANELS */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14 pt-6 sm:pt-8 [&_input]:min-h-12 [&_input]:text-base [&_button]:min-h-11">
        {activeTab !== "purity" && (
          <div className="mb-6 rounded-xl border-l-4 border-[#b27d31] bg-[#fff4df] p-4 flex flex-wrap items-center justify-between gap-3 text-base text-[#590f1e]">
            <span role="status">{rateNotice}</span>
            {manual && (
              <button type="button" className="inline-flex items-center gap-2 font-semibold underline"
                onClick={() => setOverrides(prev => ({ ...prev, [rateMetal]: undefined }))}>
                <RefreshCw size={14} /> {benchmark ? "Restore reference rate" : "Reset to sample rate"}
              </button>
            )}
          </div>
        )}
        {/* TAB 1: GOLD PRICE CALCULATOR */}
        {activeTab === "gold" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Inputs Card */}
            <div className="lg:col-span-7 bg-[#FFF8ED] rounded-3xl border border-[#C18A32]/40 p-5 sm:p-7 shadow-sm space-y-7">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B] flex items-center gap-2.5">
                  <Calculator className="w-5 h-5 text-[#C18A32]" />
                  <span>Calculate Pure {activeMetalConfig.name} Value</span>
                </h2>
                <p className="text-sm sm:text-base text-[#65564E] mt-1">
                  Select the metal, weight and purity to estimate the value before making charges.
                </p>
              </div>

              {/* Metal Selector */}
              <div className="space-y-2">
                <label className="text-sm sm:text-base font-bold text-[#4A101B] block">
                  Select Metal
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(["gold", "silver", "platinum"] as MetalType[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMetal(m)}
                      className={`py-2.5 px-3 rounded-xl border text-sm sm:text-base font-bold capitalize transition-all ${
                        selectedMetal === m
                          ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED] shadow-sm"
                          : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rate Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm sm:text-base font-bold text-[#4A101B]">
                    {activeMetalConfig.purityCode} {activeMetalConfig.name} Rate (₹ per gram)
                  </label>
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#650D1B]">₹</span>
                  <input aria-label="Rate per gram in rupees"
                    type="number"
                    min="0"
                    step="0.01"
                    value={selectedCaratRate}
                    onChange={(e) => handleSelectedCaratRateChange(Number(e.target.value) || 0)}
                    className="w-full pl-9 pr-16 py-3 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] text-base font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#65564E]">
                    / gram
                  </span>
                </div>
              </div>

              {/* Purity Pill Selector */}
              <div className="space-y-2">
                <label className="text-sm sm:text-base font-bold text-[#4A101B] block">
                  Select {activeMetalConfig.name} Purity
                </label>
                {selectedMetal === "gold" && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(Object.keys(PURITY_INFO) as PurityKey[]).map((key) => {
                      const selected = goldPurity === key;
                      const rateForCarat = Math.round(goldRate * (key === "24K" ? 1 : PURITY_INFO[key].factor));
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setGoldPurity(key)}
                          className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
                            selected
                              ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED] shadow-sm"
                              : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                          }`}
                        >
                          <div className="font-serif text-base font-bold">{key}</div>
                          <div className={`text-[10px] ${selected ? "text-[#D8A84E]" : "text-[#65564E]"}`}>
                            {PURITY_INFO[key].hallmark} · ₹{formatINR(rateForCarat)}/g
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedMetal === "silver" && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["999", "925"] as const).map((key) => {
                      const selected = silverPurity === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSilverPurity(key)}
                          className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
                            selected
                              ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED] shadow-sm"
                              : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                          }`}
                        >
                          <div className="font-serif text-base font-bold">{key}</div>
                          <div className={`text-sm ${selected ? "text-[#D8A84E]" : "text-[#65564E]"}`}>
                            {SILVER_PURITY[key].label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedMetal === "platinum" && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["Pt999", "Pt950"] as const).map((key) => {
                      const selected = platinumPurity === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setPlatinumPurity(key)}
                          className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
                            selected
                              ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED] shadow-sm"
                              : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                          }`}
                        >
                          <div className="font-serif text-base font-bold">{key}</div>
                          <div className={`text-sm ${selected ? "text-[#D8A84E]" : "text-[#65564E]"}`}>
                            {PLATINUM_PURITY[key].label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Weight Input + Quick Presets */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm sm:text-base font-bold text-[#4A101B]">
                    Gold Weight (grams)
                  </label>
                  <span className="text-xs font-bold text-[#650D1B] bg-[#F5EBDD] px-2.5 py-0.5 rounded-full">
                    {goldWeight} g
                  </span>
                </div>
                <input aria-label="Metal weight in grams"
                  type="number"
                  step="0.01"
                  min="0"
                  value={goldWeight}
                  onChange={(e) => setGoldWeight(Number(e.target.value) || 0)}
                  className="w-full px-4 py-3 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] text-base font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                />
                <input aria-label="Adjust weight in grams"
                  type="range"
                  min="0.5"
                  max="100"
                  step="0.5"
                  value={Math.min(100, goldWeight)}
                  onChange={(e) => setGoldWeight(Number(e.target.value))}
                  className="w-full accent-[#650D1B] cursor-pointer"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {[1, 2, 5, 8, 10, 20, 50].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setGoldWeight(w)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        goldWeight === w
                          ? "bg-[#C18A32] text-white border-[#C18A32]"
                          : "bg-[#FAF4E8] text-[#65564E] border-[#C18A32]/30 hover:border-[#C18A32]"
                      }`}
                    >
                      {w}g
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Royal Maroon Result Panel */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#4A101B] via-[#650D1B] to-[#4A101B] text-[#FFF8ED] rounded-3xl border-2 border-[#C18A32]/60 p-6 sm:p-7 shadow-xl space-y-5">
              <p className="text-sm text-[#fff1d2]">{rateNotice}</p>
              <div className="flex items-center justify-between border-b border-[#C18A32]/30 pb-4">
                <div>
                  <span className="text-sm font-bold uppercase tracking-widest text-[#D8A84E]">
                    Estimated {activeMetalConfig.name} Value
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1 tabular-nums">
                    ₹{formatINR(goldPriceResult.goldValue)}
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF8ED]/10 border border-[#D8A84E]/40 flex items-center justify-center">
                  <Scale className="w-6 h-6 text-[#D8A84E]" />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Selected Purity</span>
                  <span className="font-bold text-[#D8A84E]">{activeMetalConfig.purityLabel}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Effective {activeMetalConfig.purityCode} Rate</span>
                  <span className="font-bold tabular-nums">₹{formatDecimal(goldPriceResult.effectiveRatePerGram)} / g</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Pure {activeMetalConfig.name} Content</span>
                  <span className="font-bold tabular-nums">{formatDecimal(goldPriceResult.pureGoldWeight)} g</span>
                </div>
              </div>

              <p className="text-xs text-[#F5EBDD]/75 leading-relaxed bg-black/20 rounded-xl p-3 border border-white/10">
                This is the pure gold metal value. For complete jewellery billing including making charges, stones &amp; 3% GST, switch to the Jewellery Price calculator.
              </p>

              <button
                type="button"
                onClick={() => setActiveTab("jewellery")}
                className="w-full py-3 rounded-full bg-[#D8A84E] hover:bg-[#E6BE75] text-[#4A101B] font-bold text-sm transition-colors shadow-md"
              >
                Calculate Full Jewellery Price (with Making &amp; GST) →
              </button>
            </div>
          </section>
        )}

        {/* TAB 2: JEWELLERY PRICE CALCULATOR */}
        {activeTab === "jewellery" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Inputs Card */}
            <div className="lg:col-span-7 bg-[#FFF8ED] rounded-3xl border border-[#C18A32]/40 p-5 sm:p-7 shadow-sm space-y-7">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B] flex items-center gap-2.5">
                  <Diamond className="w-5 h-5 text-[#C18A32]" />
                  <span>Complete Jewellery Billing Estimator</span>
                </h2>
                <p className="text-sm sm:text-base text-[#65564E] mt-1">
                  Transparent breakdown: Net Gold Value + Making Charges + Stone Value + 3% GST.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(["gold", "silver", "platinum"] as MetalType[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMetal(m)}
                    className={`py-2 rounded-xl border text-sm sm:text-base font-bold capitalize transition-all ${
                      selectedMetal === m
                        ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED]"
                        : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm sm:text-base font-bold text-[#4A101B] mb-1.5">
                    {activeMetalConfig.purityCode} {activeMetalConfig.name} Rate (₹/g)
                  </label>
                  <input aria-label="Rate per gram in rupees"
                    type="number"
                    min="0"
                    step="0.01"
                    value={selectedCaratRate}
                    onChange={(e) => handleSelectedCaratRateChange(Number(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                  />
                </div>
                <div>
                  <label className="block text-sm sm:text-base font-bold text-[#4A101B] mb-1.5">
                    Net {activeMetalConfig.name} Weight (grams)
                  </label>
                  <input aria-label="Metal weight in grams"
                    type="number"
                    step="0.01"
                    min="0"
                    value={goldWeight}
                    onChange={(e) => setGoldWeight(Number(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                  />
                </div>
              </div>

              {/* Purity Pills */}
              <div>
                <label className="block text-sm sm:text-base font-bold text-[#4A101B] mb-1.5">
                  {activeMetalConfig.name} Purity
                </label>
                {selectedMetal === "gold" && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {(Object.keys(PURITY_INFO) as PurityKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setGoldPurity(key)}
                        className={`py-2 rounded-xl border text-sm sm:text-base font-bold transition-all ${
                          goldPurity === key
                            ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED]"
                            : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                        }`}
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                )}
                {selectedMetal === "silver" && (
                  <div className="grid grid-cols-2 gap-2">
                    {(["999", "925"] as const).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSilverPurity(key)}
                        className={`py-2 rounded-xl border text-sm sm:text-base font-bold transition-all ${
                          silverPurity === key
                            ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED]"
                            : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                        }`}
                      >
                        {SILVER_PURITY[key].label}
                      </button>
                    ))}
                  </div>
                )}
                {selectedMetal === "platinum" && (
                  <div className="grid grid-cols-2 gap-2">
                    {(["Pt999", "Pt950"] as const).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPlatinumPurity(key)}
                        className={`py-2 rounded-xl border text-sm sm:text-base font-bold transition-all ${
                          platinumPurity === key
                            ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED]"
                            : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                        }`}
                      >
                        {PLATINUM_PURITY[key].label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Making Charges */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-sm sm:text-base font-bold text-[#4A101B]">
                    Making Charges
                  </label>
                  <div className="inline-flex rounded-lg bg-[#F5EBDD] p-0.5 border border-[#C18A32]/30">
                    <button
                      type="button"
                      onClick={() => setMakingChargeType("percent")}
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                        makingChargeType === "percent"
                          ? "bg-[#650D1B] text-white"
                          : "text-[#65564E]"
                      }`}
                    >
                      % of Gold
                    </button>
                    <button
                      type="button"
                      onClick={() => setMakingChargeType("perGram")}
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                        makingChargeType === "perGram"
                          ? "bg-[#650D1B] text-white"
                          : "text-[#65564E]"
                      }`}
                    >
                      ₹ / Gram
                    </button>
                  </div>
                </div>
                <input aria-label="Making charge"
                  type="number"
                  step="0.5"
                  min="0"
                  value={makingChargeValue}
                  onChange={(e) => setMakingChargeValue(Number(e.target.value) || 0)}
                  placeholder={makingChargeType === "percent" ? "e.g. 8%" : "e.g. 500/g"}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                />
              </div>

              {/* Stone Value */}
              <div className="space-y-2 pt-1">
                <label className="block text-sm sm:text-base font-bold text-[#4A101B]">
                  Gemstone / Diamond Value (Optional)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <span className="text-sm text-[#65564E] block mb-1">Stone Weight (ct)</span>
                    <input aria-label="Stone weight in carats"
                      type="number"
                      step="0.01"
                      min="0"
                      value={stoneWeight}
                      onChange={(e) => setStoneWeight(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-[#C18A32]/40 bg-[#FAF4E8] text-sm font-semibold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                    />
                  </div>
                  <div>
                    <span className="text-sm text-[#65564E] block mb-1">Price / Carat (₹)</span>
                    <input aria-label="Price per carat in rupees"
                      type="number"
                      min="0"
                      value={stonePricePerCarat}
                      onChange={(e) => setStonePricePerCarat(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-[#C18A32]/40 bg-[#FAF4E8] text-sm font-semibold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                    />
                  </div>
                  <div>
                    <span className="text-sm text-[#65564E] block mb-1">Or Direct Total (₹)</span>
                    <input aria-label="Direct stone total in rupees"
                      type="number"
                      min="0"
                      value={stoneValue}
                      onChange={(e) => setStoneValue(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-[#C18A32]/40 bg-[#FAF4E8] text-sm font-semibold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Royal Maroon Breakdown Panel */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#4A101B] via-[#650D1B] to-[#4A101B] text-[#FFF8ED] rounded-3xl border-2 border-[#C18A32]/60 p-6 sm:p-7 shadow-xl space-y-5">
              <p className="text-sm text-[#fff1d2]">{rateNotice}</p>
              <div className="flex items-center justify-between border-b border-[#C18A32]/30 pb-4">
                <div>
                  <span className="text-sm font-bold uppercase tracking-widest text-[#D8A84E]">
                    Estimated Final Price (Incl. GST)
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1 tabular-nums">
                    ₹{formatINR(jewelleryPriceResult.total)}
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF8ED]/10 border border-[#D8A84E]/40 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#D8A84E]" />
                </div>
              </div>

              {/* Visual Cost Proportion Bar */}
              <div className="space-y-1.5">
                <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-black/30">
                  <div
                    style={{ width: `${jewelleryPriceResult.pctGold}%` }}
                    className="bg-[#D8A84E]"
                    title="Gold Value"
                  />
                  <div
                    style={{ width: `${jewelleryPriceResult.pctMaking}%` }}
                    className="bg-[#E6BE75]/70"
                    title="Making Charges"
                  />
                  {jewelleryPriceResult.pctStone > 0 && (
                    <div
                      style={{ width: `${jewelleryPriceResult.pctStone}%` }}
                      className="bg-emerald-400"
                      title="Stone Value"
                    />
                  )}
                  <div
                    style={{ width: `${jewelleryPriceResult.pctGst}%` }}
                    className="bg-white/60"
                    title="GST (3%)"
                  />
                </div>
                <div className="flex flex-wrap gap-3 text-[10px] text-[#F5EBDD]/80">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#D8A84E]" />
                    {activeMetalConfig.name} ({jewelleryPriceResult.pctGold}%)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#E6BE75]/70" />
                    Making ({jewelleryPriceResult.pctMaking}%)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-white/60" />
                    GST ({jewelleryPriceResult.pctGst}%)
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">
                    {activeMetalConfig.name} Value ({goldWeight}g, {activeMetalConfig.purityCode})
                  </span>
                  <span className="font-bold tabular-nums">₹{formatINR(jewelleryPriceResult.goldValue)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">
                    Making Charges ({makingChargeType === "percent" ? `${makingChargeValue}%` : `₹${makingChargeValue}/g`})
                  </span>
                  <span className="font-bold tabular-nums">₹{formatINR(jewelleryPriceResult.makingCharges)}</span>
                </div>
                {jewelleryPriceResult.stoneValue > 0 && (
                  <div className="flex justify-between py-1.5 border-b border-white/10">
                    <span className="text-[#F5EBDD]/80">Stone Value</span>
                    <span className="font-bold tabular-nums">₹{formatINR(jewelleryPriceResult.stoneValue)}</span>
                  </div>
                )}
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Subtotal</span>
                  <span className="font-bold tabular-nums">₹{formatINR(jewelleryPriceResult.subtotal)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">GST (3%)</span>
                  <span className="font-bold tabular-nums">₹{formatINR(jewelleryPriceResult.gst)}</span>
                </div>
              </div>

              <a
                href={`https://wa.me/918595355297?text=${encodeURIComponent(
                  `Hello Shri Swami Jewellers, I calculated an estimate for ${goldWeight}g ${activeMetalConfig.purityCode} ${activeMetalConfig.name.toLowerCase()} jewellery (approx ₹${formatINR(
                    jewelleryPriceResult.total
                  )}). Please share exact quote.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Get Exact Quote on WhatsApp</span>
              </a>
            </div>
          </section>
        )}

        {/* TAB 3: WEDDING BUDGET PLANNER */}
        {activeTab === "wedding" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-[#FFF8ED] rounded-3xl border border-[#C18A32]/40 p-5 sm:p-7 shadow-sm space-y-7">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B] flex items-center gap-2.5">
                  <Gift className="w-5 h-5 text-[#C18A32]" />
                  <span>Wedding Jewellery Budget Planner</span>
                </h2>
                <p className="text-sm sm:text-base text-[#65564E] mt-1">
                  Set your total wedding jewellery budget and pick the ornaments you need.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm sm:text-base font-bold text-[#4A101B]">
                    Total Wedding Budget (₹)
                  </label>
                  <span className="font-serif text-base font-bold text-[#650D1B]">
                    ₹{formatINR(weddingBudget)}
                  </span>
                </div>
                <input aria-label="Wedding budget in rupees"
                  type="number"
                  step="10000"
                  min="0"
                  value={weddingBudget}
                  onChange={(e) => setWeddingBudget(Number(e.target.value) || 0)}
                  className="w-full px-4 py-3 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] text-base font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { label: "₹2 Lakh", val: 200000 },
                    { label: "₹5 Lakh", val: 500000 },
                    { label: "₹10 Lakh", val: 1000000 },
                    { label: "₹15 Lakh", val: 1500000 },
                    { label: "₹25 Lakh", val: 2500000 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setWeddingBudget(preset.val)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        weddingBudget === preset.val
                          ? "bg-[#650D1B] text-[#FFF8ED] border-[#650D1B]"
                          : "bg-[#FAF4E8] text-[#65564E] border-[#C18A32]/35 hover:border-[#C18A32]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm sm:text-base font-bold text-[#4A101B]">
                  Select Ornaments to Include
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.entries(WEDDING_ITEM_META).map(([key, meta]) => {
                    const checked = Boolean(weddingItems[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setWeddingItems((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                          checked
                            ? "bg-[#650D1B]/5 border-[#650D1B] text-[#4A101B]"
                            : "bg-[#FAF4E8] border-[#C18A32]/25 text-[#65564E]"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-sm sm:text-base font-bold">{meta.label}</p>
                          <p className="text-sm text-[#65564E]">{meta.desc}</p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border ${
                            checked
                              ? "bg-[#650D1B] border-[#650D1B] text-white"
                              : "bg-white border-[#C18A32]/40"
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#FFF8ED] rounded-3xl border border-[#C18A32]/40 p-5 sm:p-7 shadow-sm space-y-7">
              <div className="flex items-center justify-between border-b border-[#C18A32]/25 pb-3">
                <h3 className="font-serif text-xl font-bold text-[#4A101B] flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5 text-[#C18A32]" />
                  <span>Suggested Budget Allocation</span>
                </h3>
                <span className="text-xs font-bold text-[#650D1B] bg-[#F5EBDD] px-3 py-1 rounded-full">
                  {weddingAllocation.length} Items
                </span>
              </div>

              <p className="text-sm text-[#590f1e]">{rateNotice}</p>
              {weddingAllocation.length === 0 ? (
                <p className="text-center text-sm text-[#65564E] py-10">
                  Select at least one ornament to see the budget plan.
                </p>
              ) : (
                <div className="space-y-4">
                  {weddingAllocation.map((item) => (
                    <div
                      key={item.key}
                      className="p-4 rounded-2xl bg-[#FAF4E8] border border-[#C18A32]/35 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="font-serif text-sm sm:text-base font-bold text-[#4A101B]">
                            {item.label}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 bg-[#650D1B] text-[#D8A84E] text-xs font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                              <Scale className="w-3 h-3" />
                              <span>Approx {formatDecimal(item.est22kGrams)}g (22K)</span>
                            </span>
                            <span className="text-sm font-semibold text-[#65564E] bg-[#F5EBDD] px-2 py-0.5 rounded-full border border-[#C18A32]/25">
                              {item.sharePercent}% share
                            </span>
                          </div>
                        </div>
                        <p className="font-serif text-lg sm:text-xl font-bold text-[#650D1B] tabular-nums flex-shrink-0">
                          ₹{formatINR(item.budget)}
                        </p>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E7D6C1] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#650D1B] to-[#C18A32] rounded-full"
                          style={{ width: `${item.sharePercent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <ExpertAdviceCard
                message={`Hello Shri Swami Jewellers, I am planning a wedding jewellery budget of ₹${formatINR(
                  weddingBudget
                )} (${weddingAllocation.map((i) => `${i.label}: ~${formatDecimal(i.est22kGrams)}g`).join(", ")}). Please share free expert advice.`}
              />
            </div>
          </section>
        )}

        {/* TAB 4: GOLD PURITY CONVERTER */}
        {activeTab === "purity" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-[#FFF8ED] rounded-3xl border border-[#C18A32]/40 p-5 sm:p-7 shadow-sm space-y-7">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B] flex items-center gap-2.5">
                  <Target className="w-5 h-5 text-[#C18A32]" />
                  <span>Gold Purity &amp; Weight Converter</span>
                </h2>
                <p className="text-sm sm:text-base text-[#65564E] mt-1">
                  Convert old 22K/18K/14K jewellery weight into equivalent 24K pure gold or another karat while keeping pure gold content identical.
                </p>
              </div>

              <div>
                <label className="block text-sm sm:text-base font-bold text-[#4A101B] mb-2">
                  From Purity
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {(Object.keys(PURITY_INFO) as PurityKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setConvertFromPurity(key)}
                      className={`py-2.5 rounded-xl border text-sm sm:text-base font-bold transition-all ${
                        convertFromPurity === key
                          ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED]"
                          : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm sm:text-base font-bold text-[#4A101B] mb-1.5">
                  Weight (grams)
                </label>
                <input aria-label="Weight to convert in grams"
                  type="number"
                  step="0.01"
                  min="0"
                  value={convertFromWeight}
                  onChange={(e) => setConvertFromWeight(Number(e.target.value) || 0)}
                  className="w-full px-4 py-3 rounded-xl border border-[#C18A32]/45 bg-[#FAF4E8] text-base font-bold text-[#4A101B] focus:outline-none focus:border-[#650D1B]"
                />
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapPurity}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F5EBDD] border border-[#C18A32]/45 text-xs font-bold text-[#650D1B] hover:bg-[#650D1B] hover:text-white transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Swap Purities</span>
                </button>
              </div>

              <div>
                <label className="block text-sm sm:text-base font-bold text-[#4A101B] mb-2">
                  Convert To Purity
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {(Object.keys(PURITY_INFO) as PurityKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setConvertToPurity(key)}
                      className={`py-2.5 rounded-xl border text-sm sm:text-base font-bold transition-all ${
                        convertToPurity === key
                          ? "bg-[#650D1B] border-[#650D1B] text-[#FFF8ED]"
                          : "bg-[#FAF4E8] border-[#C18A32]/35 text-[#4A101B] hover:border-[#C18A32]"
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-gradient-to-br from-[#4A101B] via-[#650D1B] to-[#4A101B] text-[#FFF8ED] rounded-3xl border-2 border-[#C18A32]/60 p-6 sm:p-7 shadow-xl space-y-5">
              <p className="text-sm text-[#fff1d2]">Weight conversion uses purity only. Metal prices do not affect this result.</p>
              <div className="flex items-center justify-between border-b border-[#C18A32]/30 pb-4">
                <div>
                  <span className="text-sm font-bold uppercase tracking-widest text-[#D8A84E]">
                    Equivalent {convertToPurity} Weight
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1 tabular-nums">
                    {formatDecimal(purityConversion.convertedWeight)} g
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF8ED]/10 border border-[#D8A84E]/40 flex items-center justify-center">
                  <Scale className="w-6 h-6 text-[#D8A84E]" />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Input Weight</span>
                  <span className="font-bold">
                    {formatDecimal(convertFromWeight)} g ({convertFromPurity})
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Pure 24K Gold Content</span>
                  <span className="font-bold text-[#D8A84E]">
                    {formatDecimal(purityConversion.pureGoldContent)} g
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5EBDD]/80">Converted Output</span>
                  <span className="font-bold">
                    {formatDecimal(purityConversion.convertedWeight)} g ({convertToPurity})
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#F5EBDD]/75 leading-relaxed bg-black/20 rounded-xl p-3 border border-white/10">
                Useful when exchanging old 22K or 18K ornaments for new jewellery — your pure gold content stays 100% preserved.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
