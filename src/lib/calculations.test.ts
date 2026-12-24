import {
  calculateCaratRate,
  calculatePureGoldWeight,
  calculateGoldValue,
  calculateMakingCharges,
  calculateGst,
  calculateJewelleryPrice,
  formatINR,
  PURITY_CONFIGS,
} from "@/lib/calculations";

describe("calculations", () => {
  describe("PURITY_CONFIGS", () => {
    it("has correct purity factors", () => {
      expect(PURITY_CONFIGS["24K"].factor).toBe(1);
      expect(PURITY_CONFIGS["22K"].factor).toBeCloseTo(22 / 24, 6);
      expect(PURITY_CONFIGS["18K"].factor).toBeCloseTo(18 / 24, 6);
      expect(PURITY_CONFIGS["14K"].factor).toBeCloseTo(14 / 24, 6);
    });
  });

  describe("calculateCaratRate", () => {
    it("returns base rate for 24K", () => {
      expect(calculateCaratRate(7000, "24K")).toBe(7000);
    });

    it("applies 22K factor", () => {
      const expected = Math.round(7000 * (22 / 24) * 100) / 100;
      expect(calculateCaratRate(7000, "22K")).toBe(expected);
    });

    it("applies 18K factor", () => {
      const expected = Math.round(7000 * (18 / 24) * 100) / 100;
      expect(calculateCaratRate(7000, "18K")).toBe(expected);
    });

    it("defaults to 22K for unknown purity", () => {
      expect(calculateCaratRate(7000, "99K")).toBe(
        calculateCaratRate(7000, "22K")
      );
    });

    it("clamps negative base rate to 0", () => {
      expect(calculateCaratRate(-100, "24K")).toBe(0);
    });
  });

  describe("calculatePureGoldWeight", () => {
    it("returns full weight for 24K", () => {
      expect(calculatePureGoldWeight(10, "24K")).toBe(10);
    });

    it("applies 22K factor to weight", () => {
      expect(calculatePureGoldWeight(10, "22K")).toBeCloseTo(10 * (22 / 24), 6);
    });

    it("clamps negative weight to 0", () => {
      expect(calculatePureGoldWeight(-5, "24K")).toBe(0);
    });
  });

  describe("calculateGoldValue", () => {
    it("multiplies weight by rate", () => {
      expect(calculateGoldValue(10, 5000)).toBe(50000);
    });

    it("clamps negatives to 0", () => {
      expect(calculateGoldValue(-10, 5000)).toBe(0);
      expect(calculateGoldValue(10, -5000)).toBe(0);
    });
  });

  describe("calculateMakingCharges", () => {
    it("calculates percentage-based making charges", () => {
      // 10% of 50000 = 5000
      expect(calculateMakingCharges(50000, 10, true, 10)).toBe(5000);
    });

    it("calculates fixed-per-gram making charges", () => {
      // 500 per gram * 10g = 5000
      expect(calculateMakingCharges(50000, 500, false, 10)).toBe(5000);
    });

    it("clamps negatives to 0", () => {
      expect(calculateMakingCharges(-50000, 10, true, 10)).toBe(0);
      expect(calculateMakingCharges(50000, -10, true, 10)).toBe(0);
      expect(calculateMakingCharges(50000, 500, false, -10)).toBe(0);
    });
  });

  describe("calculateGst", () => {
    it("calculates 3% GST", () => {
      expect(calculateGst(100000)).toBe(3000);
    });

    it("clamps negative to 0", () => {
      expect(calculateGst(-1000)).toBe(0);
    });
  });

  describe("calculateJewelleryPrice", () => {
    it("computes full breakdown correctly", () => {
      const result = calculateJewelleryPrice({
        goldWeight: 10,
        caratRate: 6000,
        makingChargeValue: 10,
        isMakingPercent: true,
        stoneValue: 2000,
      });
      // goldValue = 10 * 6000 = 60000
      // makingCharges = 10% of 60000 = 6000
      // stoneValue = 2000
      // subtotal = 60000 + 6000 + 2000 = 68000
      // gst = 3% of 68000 = 2040
      // total = 68000 + 2040 = 70040
      expect(result.goldValue).toBe(60000);
      expect(result.makingCharges).toBe(6000);
      expect(result.stoneValue).toBe(2000);
      expect(result.subtotal).toBe(68000);
      expect(result.gst).toBe(2040);
      expect(result.total).toBe(70040);
    });

    it("computes fixed making charges correctly", () => {
      const result = calculateJewelleryPrice({
        goldWeight: 10,
        caratRate: 6000,
        makingChargeValue: 500,
        isMakingPercent: false,
        stoneValue: 0,
      });
      // goldValue = 60000
      // makingCharges = 500 * 10 = 5000
      // subtotal = 65000
      // gst = 1950
      // total = 66950
      expect(result.goldValue).toBe(60000);
      expect(result.makingCharges).toBe(5000);
      expect(result.subtotal).toBe(65000);
      expect(result.gst).toBe(1950);
      expect(result.total).toBe(66950);
    });

    it("percentages sum to ~100", () => {
      const result = calculateJewelleryPrice({
        goldWeight: 10,
        caratRate: 6000,
        makingChargeValue: 10,
        isMakingPercent: true,
        stoneValue: 2000,
      });
      const sum =
        result.pctGold +
        result.pctMaking +
        result.pctStone +
        result.pctGst;
      expect(sum).toBeGreaterThanOrEqual(98);
      expect(sum).toBeLessThanOrEqual(102);
    });

    it("clamps all negatives to 0", () => {
      const result = calculateJewelleryPrice({
        goldWeight: -10,
        caratRate: -6000,
        makingChargeValue: -10,
        isMakingPercent: true,
        stoneValue: -2000,
      });
      expect(result.goldValue).toBe(0);
      expect(result.makingCharges).toBe(0);
      expect(result.stoneValue).toBe(0);
      expect(result.subtotal).toBe(0);
      expect(result.gst).toBe(0);
      expect(result.total).toBe(0);
    });
  });

  describe("formatINR", () => {
    it("formats with INR symbol and Indian grouping", () => {
      const formatted = formatINR(70040);
      expect(formatted).toContain("₹");
      expect(formatted).toContain("70,040");
    });

    it("rounds to whole rupees", () => {
      const formatted = formatINR(70040.99);
      expect(formatted).toContain("70,041");
    });
  });
});
