export type MetalPurity = "24K" | "22K" | "18K" | "14K" | "92.5 Silver" | "Silver 999";

export interface LiveMetalRates {
  gold24k: number;
  gold22k: number;
  gold18k: number;
  gold14k: number;
  silver999: number;
  silver925: number;
  isLive: boolean;
  lastUpdated: string | null;
}

export const FALLBACK_RATES: LiveMetalRates = {
  gold24k: 9250,
  gold22k: 8480,
  gold18k: 6940,
  gold14k: 5400,
  silver999: 102,
  silver925: 94.35,
  isLive: false,
  lastUpdated: null,
};

export interface ProductPricingSpec {
  sku: string;
  purity: MetalPurity;
  metalType: "gold" | "silver";
  hsnCode: string;
  grossWeightGrams: number;
  lessStoneGrams: number;
  netWeightGrams: number;
  makingChargeType: "percent" | "per_gram" | "flat";
  makingChargeValue: number;
  stoneValue: number;
  huid?: string;
}

export interface PriceBreakdown {
  metalRatePerGram: number;
  metalValue: number;
  makingCharges: number;
  stoneValue: number;
  subtotal: number;
  cgst: number;
  sgst: number;
  gst: number;
  total: number;
  isLive: boolean;
}

export function parseMetalRatesResponse(data: {
  indianRates?: Array<{ purity?: string; instrument_id?: string; value?: number | null }>;
  lastUpdated?: string | null;
}): LiveMetalRates {
  const rates = data?.indianRates ?? [];
  const findVal = (match: (r: { purity?: string; instrument_id?: string }) => boolean): number | null => {
    const found = rates.find(match);
    return typeof found?.value === "number" && found.value > 0 ? Math.round(found.value * 100) / 100 : null;
  };

  const g24 = findVal((r) => r.purity === "24K" || r.instrument_id === "XAU.24K.INR.G");
  const g22 = findVal((r) => r.purity === "22K" || r.instrument_id === "XAU.22K.INR.G") ?? (g24 ? Math.round(g24 * (22 / 24) * 100) / 100 : null);
  const g18 = findVal((r) => r.purity === "18K" || r.instrument_id === "XAU.18K.INR.G") ?? (g24 ? Math.round(g24 * (18 / 24) * 100) / 100 : null);
  const g14 = findVal((r) => r.purity === "14K" || r.instrument_id === "XAU.14K.INR.G") ?? (g24 ? Math.round(g24 * (14 / 24) * 100) / 100 : null);
  const s999 = findVal((r) => r.instrument_id === "XAG.999.INR.G" || (r.purity || "").toLowerCase().includes("silver 999"));
  const s925 = s999 ? Math.round(s999 * 0.925 * 100) / 100 : null;

  const isLive = Boolean(g24 || g22 || s999);
  return {
    gold24k: g24 ?? FALLBACK_RATES.gold24k,
    gold22k: g22 ?? FALLBACK_RATES.gold22k,
    gold18k: g18 ?? FALLBACK_RATES.gold18k,
    gold14k: g14 ?? FALLBACK_RATES.gold14k,
    silver999: s999 ?? FALLBACK_RATES.silver999,
    silver925: s925 ?? FALLBACK_RATES.silver925,
    isLive,
    lastUpdated: data?.lastUpdated ?? null,
  };
}

export function getRateForPurity(purity: MetalPurity, rates: LiveMetalRates): number {
  switch (purity) {
    case "24K":
      return rates.gold24k;
    case "22K":
      return rates.gold22k;
    case "18K":
      return rates.gold18k;
    case "14K":
      return rates.gold14k;
    case "Silver 999":
      return rates.silver999;
    case "92.5 Silver":
      return rates.silver925;
  }
}

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) % 100000;
  }
  return hash;
}

/**
 * Generates realistic, deterministic jewellery weight/purity specs for catalog items
 * so dynamic pricing works consistently across cards, product pages, cart & invoices.
 */
export function getProductPricingSpec(item: {
  id: string;
  title: string;
  category: string;
  description?: string;
}): ProductPricingSpec {
  const titleLower = `${item.title} ${item.id}`.toLowerCase();
  const h = stableHash(item.id);
  const skuPrefix = item.category.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, "X");
  const sku = `SSJ-${skuPrefix}-${String(100 + (h % 899))}`;

  const isSilver =
    item.category === "silver" ||
    titleLower.includes("silver") ||
    titleLower.includes("payal") ||
    titleLower.includes("kada");

  if (isSilver && !titleLower.includes("gold")) {
    const isPayal = titleLower.includes("payal");
    const net = isPayal ? 32 + (h % 18) : 38 + (h % 22);
    return {
      sku,
      purity: "92.5 Silver",
      metalType: "silver",
      hsnCode: "7114",
      grossWeightGrams: net,
      lessStoneGrams: 0,
      netWeightGrams: net,
      makingChargeType: "per_gram",
      makingChargeValue: 45,
      stoneValue: 0,
    };
  }

  const is18k = titleLower.includes("18k") || titleLower.includes("750");
  const purity: MetalPurity = is18k ? "18K" : "22K";
  const wtMatch = titleLower.match(/(\d+(?:\.\d+)?)\s*gm/);

  let net = wtMatch ? parseFloat(wtMatch[1]) : 0;
  let makingPct = 14;
  let stoneVal = 0;

  if (!net || net <= 0) {
    switch (item.category) {
      case "necklaces":
        net = titleLower.includes("rani") || titleLower.includes("patta") ? 28 + (h % 14) : 14 + (h % 9);
        makingPct = 15;
        stoneVal = titleLower.includes("meenakari") ? 1800 : 0;
        break;
      case "chokers":
        net = 18 + (h % 12);
        makingPct = 16;
        stoneVal = titleLower.includes("meenakari") ? 1500 : 0;
        break;
      case "earrings":
        net = titleLower.includes("jhumka") ? 7 + (h % 4) : titleLower.includes("stud") ? 1.5 + (h % 2) * 0.5 : 5 + (h % 4);
        makingPct = 14;
        break;
      case "rings":
        net = titleLower.includes("mens") ? 5.5 + (h % 3) * 0.5 : titleLower.includes("daisy") || titleLower.includes("infinity") ? 2.2 + (h % 10) * 0.1 : 3.2 + (h % 15) * 0.1;
        makingPct = 13;
        break;
      case "mangalsutra":
        net = titleLower.includes("vati") ? 1.4 + (h % 8) * 0.1 : 3.2 + (h % 15) * 0.1;
        makingPct = 14;
        break;
      case "pendants":
        net = titleLower.includes("locket") ? 0.9 + (h % 6) * 0.1 : 4.2 + (h % 3) * 0.5;
        makingPct = 14;
        break;
      case "nosepins":
        net = titleLower.includes("bridal") || titleLower.includes("nath") ? 2.0 + (h % 10) * 0.1 : 0.6 + (h % 4) * 0.1;
        makingPct = 16;
        break;
      case "bridal-accessories":
        net = 2.8 + (h % 12) * 0.15;
        makingPct = 16;
        break;
      default:
        net = 6 + (h % 8);
        makingPct = 14;
        break;
    }
  }

  net = Math.round(net * 100) / 100;
  const lessStone = stoneVal > 0 ? 0.35 : 0;
  const gross = Math.round((net + lessStone) * 100) / 100;

  return {
    sku,
    purity,
    metalType: "gold",
    hsnCode: "7113",
    grossWeightGrams: gross,
    lessStoneGrams: lessStone,
    netWeightGrams: net,
    makingChargeType: "percent",
    makingChargeValue: makingPct,
    stoneValue: stoneVal,
    huid: "BIS HUID",
  };
}

export function calculatePriceBreakdown(spec: ProductPricingSpec, rates: LiveMetalRates): PriceBreakdown {
  const metalRatePerGram = getRateForPurity(spec.purity, rates);
  const metalValue = Math.round(spec.netWeightGrams * metalRatePerGram);

  let makingCharges = 0;
  if (spec.makingChargeType === "percent") {
    makingCharges = Math.round((metalValue * spec.makingChargeValue) / 100);
  } else if (spec.makingChargeType === "per_gram") {
    makingCharges = Math.round(spec.netWeightGrams * spec.makingChargeValue);
  } else {
    makingCharges = Math.round(spec.makingChargeValue);
  }

  const stoneValue = Math.round(spec.stoneValue || 0);
  const subtotal = metalValue + makingCharges + stoneValue;
  const cgst = Math.round(subtotal * 0.015);
  const sgst = Math.round(subtotal * 0.015);
  const gst = cgst + sgst;
  const total = subtotal + gst;

  return {
    metalRatePerGram,
    metalValue,
    makingCharges,
    stoneValue,
    subtotal,
    cgst,
    sgst,
    gst,
    total,
    isLive: rates.isLive,
  };
}

export function cartItemKey(id: string, size?: string): string {
  return `${id}__${(size || "").trim()}`;
}

export interface CartTotals {
  metalTotal: number;
  makingTotal: number;
  stoneTotal: number;
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  gst: number;
  total: number;
}

/**
 * Single source of truth for cart & estimate totals so Drawer, Cart Page,
 * and Estimate/Invoice emails never drift by ₹1–₹2 due to per-line rounding.
 */
export function calculateCartTotals(
  rows: Array<{ breakdown: PriceBreakdown; qty: number }>,
  supplyType: "intra" | "inter" = "intra"
): CartTotals {
  const metalTotal = rows.reduce((a, r) => a + r.breakdown.metalValue * Math.max(1, r.qty), 0);
  const makingTotal = rows.reduce((a, r) => a + r.breakdown.makingCharges * Math.max(1, r.qty), 0);
  const stoneTotal = rows.reduce((a, r) => a + r.breakdown.stoneValue * Math.max(1, r.qty), 0);
  const subtotal = metalTotal + makingTotal + stoneTotal;
  const cgst = supplyType === "intra" ? Math.round(subtotal * 0.015) : 0;
  const sgst = supplyType === "intra" ? Math.round(subtotal * 0.015) : 0;
  const igst = supplyType === "inter" ? Math.round(subtotal * 0.03) : 0;
  const gst = cgst + sgst + igst;
  const total = subtotal + gst;
  return { metalTotal, makingTotal, stoneTotal, subtotal, cgst, sgst, igst, gst, total };
}

export function formatINR(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

/**
 * Converts a rupee integer into Indian numbering words (Crores / Lakhs / Thousands).
 */
export function numberToIndianWords(num: number): string {
  const n = Math.round(Math.abs(num));
  if (n === 0) return "Rupees Zero Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const twoDigits = (x: number): string => {
    if (x < 20) return ones[x];
    const t = Math.floor(x / 10);
    const o = x % 10;
    return `${tens[t]}${o ? ` ${ones[o]}` : ""}`;
  };

  const threeDigits = (x: number): string => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    return `${h ? `${ones[h]} Hundred` : ""}${h && rem ? " " : ""}${rem ? twoDigits(rem) : ""}`;
  };

  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `Rupees ${parts.join(" ")} Only`;
}
