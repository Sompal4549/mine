/**
 * Pure jewellery calculation logic.
 * Extracted from CalculatorsView for testability. No side effects, no API calls.
 */

export interface PurityConfig {
  label: string;
  factor: number;
  carat: number;
}

export const PURITY_CONFIGS: Record<string, PurityConfig> = {
  "24K": { label: "24 Karat (99.9%)", factor: 1, carat: 24 },
  "22K": { label: "22 Karat (91.6%)", factor: 22 / 24, carat: 22 },
  "18K": { label: "18 Karat (75%)", factor: 18 / 24, carat: 18 },
  "14K": { label: "14 Karat (58.5%)", factor: 14 / 24, carat: 14 },
};

/**
 * Calculate the effective rate per gram for a given base 24K rate and purity.
 */
export function calculateCaratRate(baseRate: number, purity: string): number {
  const config = PURITY_CONFIGS[purity] ?? PURITY_CONFIGS["22K"];
  return Math.max(0, Math.round(baseRate * config.factor * 100) / 100);
}

/**
 * Calculate pure gold content weight given total weight and purity factor.
 */
export function calculatePureGoldWeight(weight: number, purity: string): number {
  const config = PURITY_CONFIGS[purity] ?? PURITY_CONFIGS["22K"];
  return Math.max(0, weight) * config.factor;
}

/**
 * Calculate gold value from weight and rate.
 */
export function calculateGoldValue(weight: number, rate: number): number {
  return Math.max(0, weight) * Math.max(0, rate);
}

/**
 * Calculate making charges: either percentage of gold value or fixed per gram.
 */
export function calculateMakingCharges(
  goldValue: number,
  makingChargeValue: number,
  isPercent: boolean,
  weight: number
): number {
  if (isPercent) {
    return Math.max(0, (goldValue * Math.max(0, makingChargeValue)) / 100);
  }
  return Math.max(0, makingChargeValue) * Math.max(0, weight);
}

/**
 * Calculate GST (3% on gold + making charges).
 */
export function calculateGst(subtotal: number): number {
  return Math.max(0, Math.round((subtotal * 3) / 100));
}

/**
 * Calculate full jewellery price breakdown.
 */
export interface JewelleryPriceBreakdown {
  goldValue: number;
  makingCharges: number;
  stoneValue: number;
  subtotal: number;
  gst: number;
  total: number;
  pctGold: number;
  pctMaking: number;
  pctStone: number;
  pctGst: number;
}

export function calculateJewelleryPrice({
  goldWeight,
  caratRate,
  makingChargeValue,
  isMakingPercent,
  stoneValue,
}: {
  goldWeight: number;
  caratRate: number;
  makingChargeValue: number;
  isMakingPercent: boolean;
  stoneValue: number;
}): JewelleryPriceBreakdown {
  const safeWeight = Math.max(0, goldWeight);
  const goldValue = calculateGoldValue(safeWeight, caratRate);
  const makingCharges = calculateMakingCharges(
    goldValue,
    makingChargeValue,
    isMakingPercent,
    safeWeight
  );
  const safeStone = Math.max(0, stoneValue);
  const subtotal = goldValue + makingCharges + safeStone;
  const gst = calculateGst(subtotal);
  const total = subtotal + gst;
  const safeTotal = Math.max(0, total);

  return {
    goldValue: Math.round(goldValue),
    makingCharges: Math.round(makingCharges),
    stoneValue: Math.round(safeStone),
    subtotal: Math.round(subtotal),
    gst: Math.round(gst),
    total: Math.round(total),
    pctGold: safeTotal > 0 ? Math.round((goldValue / safeTotal) * 100) : 0,
    pctMaking: safeTotal > 0 ? Math.round((makingCharges / safeTotal) * 100) : 0,
    pctStone: safeTotal > 0 ? Math.round((safeStone / safeTotal) * 100) : 0,
    pctGst: safeTotal > 0 ? Math.round((gst / safeTotal) * 100) : 0,
  };
}

/**
 * Format a number as Indian Rupees (INR) with comma separators.
 */
export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
