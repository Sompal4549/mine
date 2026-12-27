import { buildInvoiceEmailHtml, buildAdminEstimateNotificationHtml } from "./invoice-email";
import type { InvoicePayload } from "./invoice-types";

const basePayload: InvoicePayload = {
  docType: "estimate",
  docNumber: "SSJ/EST/26-1001",
  issueDate: "2026-12-27",
  validUntil: "2027-01-03",
  supplyType: "inter",
  branchId: "delhi",
  sellerName: "Shri Swami Jewellers",
  sellerAddress: "Delhi NCR",
  sellerState: "Delhi (07)",
  sellerGstin: "07ABCDE1234F1Z5",
  sellerBisLicense: "CM/L-9999999999",
  sellerPhone: "+91 85953 55297",
  sellerEmail: "store@example.com",
  customerName: 'Asha <script>alert("xss")</script>',
  customerPhone: "+91 99999 00000",
  customerEmail: "asha@example.com",
  customerAddress: "",
  customerState: "Bihar (10)",
  customerPan: "",
  customerGstin: "",
  items: [
    {
      id: "item-1",
      description: "22K Gold Locket",
      sku: "SSJ-PEN-100",
      hsnCode: "7113",
      purity: "22K",
      huid: "BIS HUID",
      grossWeight: 2,
      lessStoneWeight: 0,
      netWeight: 2,
      ratePerGram: 8500,
      makingChargeType: "percent",
      makingChargeValue: 14,
      stoneValue: 0,
      qty: 1,
    },
  ],
  discount: 0,
  oldGoldWeight: 0,
  oldGoldPurity: "22K Old Gold",
  oldGoldDeduction: 0,
  paymentMode: "Estimate / Quotation",
  paymentRef: "",
  advancePaid: 0,
  notes: "Gift message: <b>Happy Birthday</b>",
  terms: "Standard terms.",
};

describe("buildInvoiceEmailHtml", () => {
  it("escapes user HTML and keeps Gmail/Outlook table layout with CID logos", () => {
    const html = buildInvoiceEmailHtml(basePayload);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("cid:ssj-logo-mark");
    expect(html).toContain("cid:ssj-logo-wordmark");
    expect(html).toContain("IGST (3.0%)");
    expect(html).toContain("SSJ/EST/26-1001");
    expect(html).toContain("PRICE ESTIMATE / QUOTATION");
  });

  it("includes admin lead alert banner, Reply/WhatsApp links, and escaped details", () => {
    const html = buildAdminEstimateNotificationHtml(basePayload);
    expect(html).toContain("Admin Alert");
    expect(html).toContain("New Customer Estimate Request");
    expect(html).toContain("Reply to Customer");
    expect(html).toContain("https://wa.me/919999900000");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("SSJ/EST/26-1001");
  });
});
