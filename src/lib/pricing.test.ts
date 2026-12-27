import {
  FALLBACK_RATES,
  calculateCartTotals,
  calculatePriceBreakdown,
  cartItemKey,
  getProductPricingSpec,
  numberToIndianWords,
  parseMetalRatesResponse,
} from "./pricing";
import { calcInvoiceTotals } from "./invoice-types";

describe("pricing & cart helpers", () => {
  it("parses live metal rates with fallbacks", () => {
    const parsed = parseMetalRatesResponse({
      indianRates: [{ purity: "24K", value: 12000 }, { instrument_id: "XAG.999.INR.G", value: 150 }],
      lastUpdated: "2026-12-27T00:00:00Z",
    });
    expect(parsed.isLive).toBe(true);
    expect(parsed.gold24k).toBe(12000);
    expect(parsed.gold22k).toBe(11000);
    expect(parsed.gold18k).toBe(9000);
    expect(parsed.silver925).toBeCloseTo(138.75, 2);
  });

  it("extracts weight from id even after title polishing", () => {
    const spec = getProductPricingSpec({
      id: "real-earrings-ribbed-7gm",
      title: "Ribbed Sunburst 22K Gold Statement Earrings",
      category: "earrings",
    });
    expect(spec.purity).toBe("22K");
    expect(spec.netWeightGrams).toBe(7);
  });

  it("separates same product with different sizes via cartItemKey", () => {
    expect(cartItemKey("real-mens-ring-1", "12")).not.toBe(cartItemKey("real-mens-ring-1", "16"));
    expect(cartItemKey("real-mens-ring-1", undefined)).toBe("real-mens-ring-1__");
    expect(cartItemKey("real-mens-ring-1", " 14 ")).toBe("real-mens-ring-1__14");
  });

  it("matches GST rounding parity between calculateCartTotals and calcInvoiceTotals", () => {
    const items = [
      { id: "a", title: "Kite Locket", category: "pendants" },
      { id: "b", title: "Floral Stud", category: "earrings" },
      { id: "c", title: "Signet Ring", category: "rings" },
    ];
    const specs = items.map((i) => getProductPricingSpec(i));
    const rows = specs.map((s) => ({ breakdown: calculatePriceBreakdown(s, FALLBACK_RATES), qty: 2 }));

    const intraCart = calculateCartTotals(rows, "intra");
    const intraInv = calcInvoiceTotals({
      supplyType: "intra",
      discount: 0,
      oldGoldDeduction: 0,
      advancePaid: 0,
      items: specs.map((s) => ({
        id: s.sku,
        description: s.sku,
        sku: s.sku,
        hsnCode: s.hsnCode,
        purity: s.purity,
        huid: "",
        grossWeight: s.grossWeightGrams,
        lessStoneWeight: s.lessStoneGrams,
        netWeight: s.netWeightGrams,
        ratePerGram: FALLBACK_RATES.gold22k,
        makingChargeType: s.makingChargeType,
        makingChargeValue: s.makingChargeValue,
        stoneValue: s.stoneValue,
        qty: 2,
      })),
    });

    expect(intraCart.subtotal).toBe(intraInv.taxableValue);
    expect(intraCart.cgst).toBe(intraInv.cgst);
    expect(intraCart.sgst).toBe(intraInv.sgst);
    expect(intraCart.total).toBe(intraInv.grandTotal);

    const interCart = calculateCartTotals(rows, "inter");
    expect(interCart.cgst).toBe(0);
    expect(interCart.sgst).toBe(0);
    expect(interCart.igst).toBe(Math.round(interCart.subtotal * 0.03));
  });

  it("converts Indian currency amounts into words", () => {
    expect(numberToIndianWords(0)).toBe("Rupees Zero Only");
    expect(numberToIndianWords(19175)).toBe("Rupees Nineteen Thousand One Hundred Seventy Five Only");
    expect(numberToIndianWords(125000)).toBe("Rupees One Lakh Twenty Five Thousand Only");
  });
});
