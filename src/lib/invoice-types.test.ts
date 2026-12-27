import { calcInvoiceTotals, calcLineItem, isPlaceholderCompliance } from "./invoice-types";

describe("invoice-types calculations & compliance checks", () => {
  it("computes line item metal, percentage making, stone, and qty", () => {
    const line = calcLineItem({
      id: "1",
      description: "22K Gold Choker",
      sku: "SSJ-CHK-101",
      hsnCode: "7113",
      purity: "22K",
      huid: "AB1234",
      grossWeight: 20.5,
      lessStoneWeight: 0.5,
      netWeight: 20,
      ratePerGram: 8000,
      makingChargeType: "percent",
      makingChargeValue: 10,
      stoneValue: 2000,
      qty: 2,
    });
    expect(line.metalValue).toBe(160000);
    expect(line.making).toBe(16000);
    expect(line.unitTotal).toBe(178000);
    expect(line.lineTotal).toBe(356000);
  });

  it("calculates inter-state IGST, discount, old gold exchange, and balance due", () => {
    const totals = calcInvoiceTotals({
      supplyType: "inter",
      discount: 1000,
      oldGoldDeduction: 10000,
      advancePaid: 5000,
      items: [
        {
          id: "1",
          description: "22K Gold Ring",
          sku: "SSJ-RNG-102",
          hsnCode: "7113",
          purity: "22K",
          huid: "",
          grossWeight: 5,
          lessStoneWeight: 0,
          netWeight: 5,
          ratePerGram: 8000,
          makingChargeType: "per_gram",
          makingChargeValue: 400,
          stoneValue: 0,
          qty: 1,
        },
      ],
    });
    expect(totals.grossSubtotal).toBe(42000);
    expect(totals.taxableValue).toBe(41000);
    expect(totals.cgst).toBe(0);
    expect(totals.sgst).toBe(0);
    expect(totals.igst).toBe(1230);
    expect(totals.grandTotal).toBe(32230);
    expect(totals.balanceDue).toBe(27230);
  });

  it("flags placeholder GSTIN and BIS license numbers", () => {
    expect(isPlaceholderCompliance("07AAAAA0000A1Z5", "CM/L-8400001234")).toBe(true);
    expect(isPlaceholderCompliance("07ABCDE1234F1Z5", "CM/L-9876543210")).toBe(false);
    expect(isPlaceholderCompliance("", "CM/L-9876543210")).toBe(true);
  });
});
