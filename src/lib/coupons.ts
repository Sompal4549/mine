export type CouponType = "flat" | "percent_making" | "percent_subtotal";

export interface CouponRecord {
  code: string;
  title: string;
  type: CouponType;
  value: number;
  minSubtotal: number;
  maxDiscount: number;
  active: boolean;
  expiresAt?: string;
  usageLimit?: number;
  usedCount: number;
  createdAt: string;
}

export const DEFAULT_COUPONS: CouponRecord[] = [
  {
    code: "WELCOME500",
    title: "₹500 off first jewellery order (min ₹15,000)",
    type: "flat",
    value: 500,
    minSubtotal: 15000,
    maxDiscount: 500,
    active: true,
    usedCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    code: "FESTIVE10",
    title: "10% off making charges (up to ₹3,000, min ₹20,000)",
    type: "percent_making",
    value: 10,
    minSubtotal: 20000,
    maxDiscount: 3000,
    active: true,
    usedCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    code: "HERITAGE1966",
    title: "₹1,966 off bridal & heritage orders (min ₹75,000)",
    type: "flat",
    value: 1966,
    minSubtotal: 75000,
    maxDiscount: 1966,
    active: true,
    usedCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export interface CouponEvaluation {
  valid: boolean;
  code: string;
  discount: number;
  title?: string;
  reason?: string;
}

export function normalizeCouponCode(raw: string): string {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24);
}

/**
 * Pure server-side coupon evaluation. Never trust client-supplied discount amounts.
 */
export function evaluateCoupon(
  coupons: CouponRecord[],
  rawCode: string,
  subtotalBeforeDiscount: number,
  makingTotal: number,
  now: Date = new Date()
): CouponEvaluation {
  const code = normalizeCouponCode(rawCode);
  if (!code) {
    return { valid: false, code: "", discount: 0, reason: "Please enter a coupon code." };
  }

  const found = coupons.find((c) => c.code.toUpperCase() === code);
  if (!found || !found.active) {
    return { valid: false, code, discount: 0, reason: "This coupon code is invalid or inactive." };
  }

  if (found.expiresAt) {
    const exp = new Date(found.expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < now.getTime()) {
      return { valid: false, code, discount: 0, reason: "This coupon code has expired." };
    }
  }

  if (typeof found.usageLimit === "number" && found.usageLimit > 0 && found.usedCount >= found.usageLimit) {
    return { valid: false, code, discount: 0, reason: "This coupon code has reached its usage limit." };
  }

  const subtotal = Math.max(0, Math.round(subtotalBeforeDiscount));
  if (subtotal < found.minSubtotal) {
    return {
      valid: false,
      code,
      discount: 0,
      reason: `Minimum order value of ₹${found.minSubtotal.toLocaleString("en-IN")} required for ${code}.`,
    };
  }

  let rawDiscount = 0;
  if (found.type === "flat") {
    rawDiscount = found.value;
  } else if (found.type === "percent_making") {
    rawDiscount = Math.round((Math.max(0, makingTotal) * found.value) / 100);
  } else {
    rawDiscount = Math.round((subtotal * found.value) / 100);
  }

  const capped = Math.min(rawDiscount, found.maxDiscount > 0 ? found.maxDiscount : rawDiscount, subtotal);
  return {
    valid: capped > 0,
    code: found.code,
    discount: Math.max(0, Math.round(capped)),
    title: found.title,
    reason: capped > 0 ? undefined : "No discount applicable for these items.",
  };
}

/**
 * Computes GST totals after applying a verified pre-tax discount.
 * Matches calculateCartTotals() intra (1.5% + 1.5%) / inter (3%) rounding.
 */
export function applyDiscountWithGst(
  subtotalBeforeDiscount: number,
  discount: number,
  supplyType: "intra" | "inter"
) {
  const safeDiscount = Math.min(Math.max(0, Math.round(discount)), Math.max(0, Math.round(subtotalBeforeDiscount)));
  const taxableSubtotal = Math.max(0, Math.round(subtotalBeforeDiscount) - safeDiscount);
  const totalGst = Math.round(taxableSubtotal * 0.03);
  const cgst = supplyType === "intra" ? Math.round(taxableSubtotal * 0.015) : 0;
  const sgst = supplyType === "intra" ? totalGst - cgst : 0;
  const igst = supplyType === "inter" ? totalGst : 0;
  const grandTotal = taxableSubtotal + totalGst;
  return { discount: safeDiscount, taxableSubtotal, cgst, sgst, igst, totalGst, grandTotal };
}
