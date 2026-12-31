import { createHmac } from "crypto";
import { DEFAULT_COUPONS, applyDiscountWithGst, evaluateCoupon } from "@/lib/coupons";
import { verifyRazorpayPaymentSignature, verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { buildOrderConfirmationHtml } from "@/lib/order-email";
import type { StoredOrder } from "@/lib/ecommerce-store";

describe("coupons & GST discount engine", () => {
  it("applies flat WELCOME500 when subtotal >= 15000", () => {
    const res = evaluateCoupon(DEFAULT_COUPONS, "welcome500", 20000, 2500);
    expect(res.valid).toBe(true);
    expect(res.code).toBe("WELCOME500");
    expect(res.discount).toBe(500);
  });

  it("rejects coupon when below minimum order value", () => {
    const res = evaluateCoupon(DEFAULT_COUPONS, "HERITAGE1966", 30000, 4000);
    expect(res.valid).toBe(false);
    expect(res.discount).toBe(0);
    expect(res.reason).toContain("75,000");
  });

  it("caps percent_making discount at maxDiscount", () => {
    const res = evaluateCoupon(DEFAULT_COUPONS, "FESTIVE10", 300000, 50000);
    expect(res.valid).toBe(true);
    expect(res.discount).toBe(3000);
  });

  it("rejects expired and maxed-out coupons", () => {
    const expired = evaluateCoupon(
      [{ ...DEFAULT_COUPONS[0], code: "OLD1", expiresAt: "2020-01-01T00:00:00Z" }],
      "OLD1",
      50000,
      5000
    );
    expect(expired.valid).toBe(false);

    const capped = evaluateCoupon(
      [{ ...DEFAULT_COUPONS[0], code: "USED1", usageLimit: 2, usedCount: 2 }],
      "USED1",
      50000,
      5000
    );
    expect(capped.valid).toBe(false);
  });

  it("computes intra/inter GST consistently after discount", () => {
    const intra = applyDiscountWithGst(20000, 500, "intra");
    expect(intra.taxableSubtotal).toBe(19500);
    expect(intra.cgst + intra.sgst).toBe(intra.totalGst);
    expect(intra.igst).toBe(0);
    expect(intra.grandTotal).toBe(19500 + intra.totalGst);

    const inter = applyDiscountWithGst(20000, 500, "inter");
    expect(inter.cgst).toBe(0);
    expect(inter.sgst).toBe(0);
    expect(inter.igst).toBe(inter.totalGst);
  });
});

describe("razorpay HMAC signature verification", () => {
  it("verifies valid payment signature and rejects tampered one", () => {
    const secret = "test_secret_key";
    const sig = createHmac("sha256", secret).update("order_123|pay_456").digest("hex");
    expect(verifyRazorpayPaymentSignature("order_123", "pay_456", sig, secret)).toBe(true);
    expect(verifyRazorpayPaymentSignature("order_123", "pay_999", sig, secret)).toBe(false);
    expect(verifyRazorpayPaymentSignature("order_123", "pay_456", "bad", secret)).toBe(false);
  });

  it("verifies raw webhook body signature", () => {
    const raw = JSON.stringify({ event: "payment.captured" });
    const sig = createHmac("sha256", "whsec_test").update(raw).digest("hex");
    expect(verifyRazorpayWebhookSignature(raw, sig, "whsec_test")).toBe(true);
    expect(verifyRazorpayWebhookSignature(`${raw} `, sig, "whsec_test")).toBe(false);
  });
});

describe("order email escaping", () => {
  it("escapes HTML in customer-provided fields", () => {
    const order: StoredOrder = {
      id: "ord_1",
      orderNumber: "SSJ/ORD/26-1231-1001",
      customerName: "<script>alert(1)</script>Asha",
      customerEmail: "asha@example.com",
      customerPhone: "9876543210",
      shippingAddress: "12 Main Rd",
      city: "Delhi",
      pincode: "110001",
      customerState: "Delhi (07)",
      supplyType: "intra",
      items: [
        {
          productId: "p1",
          title: "Gold Ring <b>Test</b>",
          sku: "SSJ-1",
          purity: "22K",
          hsnCode: "7113",
          qty: 1,
          grossWeight: 3,
          lessStoneWeight: 0,
          netWeight: 3,
          ratePerGram: 10000,
          makingChargeType: "percent",
          makingChargeValue: 14,
          makingAmount: 4200,
          stoneValue: 0,
          lineSubtotal: 34200,
        },
      ],
      metalTotal: 30000,
      makingTotal: 4200,
      stoneTotal: 0,
      subtotalBeforeDiscount: 34200,
      discount: 0,
      taxableSubtotal: 34200,
      cgst: 513,
      sgst: 513,
      igst: 0,
      grandTotal: 35226,
      giftWrap: true,
      giftMessage: "<img src=x onerror=alert(1)>",
      paymentMethod: "bank_transfer",
      paymentStatus: "unpaid",
      status: "pending",
      isLiveRates: true,
      timeline: [],
      createdAt: "2026-12-31T00:00:00.000Z",
      updatedAt: "2026-12-31T00:00:00.000Z",
    };
    const html = buildOrderConfirmationHtml(order, true);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;");
  });
});
