/** @jest-environment node */
import { createHmac } from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/payments/razorpay/webhook/route";
import {
  createOrderWithStock,
  registerWebhookEvent,
  upsertCatalogProduct,
} from "@/lib/ecommerce-store";

const ORDERS_FILE = path.join(process.cwd(), ".local-data", "orders.json");
const EVENTS_FILE = path.join(process.cwd(), ".local-data", "webhook-events.json");

function webhookBody(event: string, rzOrderId: string, rzPaymentId: string): string {
  return JSON.stringify({
    event,
    payload: { payment: { entity: { id: rzPaymentId, order_id: rzOrderId } } },
  });
}

function signature(raw: string, secret: string): string {
  return createHmac("sha256", secret).update(raw).digest("hex");
}

function reqWithSig(raw: string, sig: string, eventId?: string) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-razorpay-signature": sig,
  };
  if (eventId) headers["x-razorpay-event-id"] = eventId;
  return new NextRequest("http://localhost/api/payments/razorpay/webhook", {
    method: "POST",
    headers,
    body: raw,
  });
}

async function cleanFiles() {
  await fs.rm(ORDERS_FILE, { force: true });
  await fs.rm(EVENTS_FILE, { force: true });
}

async function seedPaidOrder(orderNumber: string, rzOrderId: string) {
  await upsertCatalogProduct(
    {
      id: "w-hook-prod",
      title: "Hook Product",
      category: "rings",
      tags: [],
      image: "/images/t.webp",
      description: "T",
      stockQty: 5,
      isActive: true,
    },
    true
  );
  await createOrderWithStock({
    order: {
      id: "ord_hook",
      orderNumber,
      customerName: "H",
      customerEmail: "h@example.com",
      customerPhone: "9876543210",
      shippingAddress: "1 A",
      city: "Delhi",
      pincode: "110001",
      customerState: "Delhi (07)",
      supplyType: "intra",
      items: [
        {
          productId: "w-hook-prod",
          title: "Hook Product",
          sku: "HP-1",
          purity: "22K",
          hsnCode: "7113",
          qty: 1,
          grossWeight: 1,
          lessStoneWeight: 0,
          netWeight: 1,
          ratePerGram: 1000,
          makingChargeType: "flat",
          makingChargeValue: 0,
          makingAmount: 0,
          stoneValue: 0,
          lineSubtotal: 1000,
        },
      ],
      metalTotal: 1000,
      makingTotal: 0,
      stoneTotal: 0,
      subtotalBeforeDiscount: 1000,
      discount: 0,
      taxableSubtotal: 1000,
      cgst: 0,
      sgst: 0,
      igst: 0,
      grandTotal: 1000,
      giftWrap: false,
      paymentMethod: "razorpay",
      paymentStatus: "paid",
      status: "confirmed",
      razorpayOrderId: rzOrderId,
      razorpayPaymentId: "pay_h",
      isLiveRates: false,
      timeline: [],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    stockLines: [{ productId: "w-hook-prod", qty: 1 }],
  });
}

describe("razorpay webhook idempotency & state guards", () => {
  const originalEnv = process.env;

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_KEY_ID = "rk_test";
    process.env.RAZORPAY_KEY_SECRET = "sk_test";
    process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test";
    await cleanFiles();
  });

  afterEach(async () => {
    await cleanFiles();
  });

  it("rejects duplicate delivery of the same event id", async () => {
    await seedPaidOrder("SSJ/ORD/26-0101-9001", "order_dup");
    const raw = webhookBody("payment.captured", "order_dup", "pay_dup");
    const sig = signature(raw, "whsec_test");

    const first = await POST(reqWithSig(raw, sig, "evt_dup"));
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ ok: true });

    const second = await POST(reqWithSig(raw, sig, "evt_dup"));
    expect(second.status).toBe(200);
    expect(await second.json()).toEqual({ ok: true, duplicate: true });
  });

  it("never downgrades paymentStatus paid to failed", async () => {
    await seedPaidOrder("SSJ/ORD/26-0101-9002", "order_paid");
    const raw = webhookBody("payment.failed", "order_paid", "pay_fail");
    const sig = signature(raw, "whsec_test");

    const res = await POST(reqWithSig(raw, sig, "evt_paid_fail"));
    expect(res.status).toBe(200);

    const { listOrders } = await import("@/lib/ecommerce-store");
    const orders = await listOrders();
    const match = orders.find((o) => o.orderNumber === "SSJ/ORD/26-0101-9002");
    expect(match?.paymentStatus).toBe("paid");
  });

  it("registerWebhookEvent is true first delivery and false on duplicate", async () => {
    expect(await registerWebhookEvent("evt_x")).toBe(true);
    expect(await registerWebhookEvent("evt_x")).toBe(false);
    expect(await registerWebhookEvent("evt_y")).toBe(true);
  });
});
