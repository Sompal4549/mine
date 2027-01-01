import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { listOrders, registerWebhookEvent, updateOrder } from "@/lib/ecommerce-store";
import { getRazorpayConfig, verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`razorpay-webhook:${clientIp(request.headers)}`, 120, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const cfg = getRazorpayConfig();
  if (!cfg?.webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!verifyRazorpayWebhookSignature(rawBody, signature, cfg.webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: { id?: string; order_id?: string };
        };
      };
    };

    const eventType = event.event;
    const payment = event.payload?.payment?.entity;
    const rzOrderId = payment?.order_id;
    const rzPaymentId = payment?.id;
    if (!rzOrderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // Idempotency key: Razorpay event id, fallback to a deterministic composite.
    const eventKey =
      (request.headers.get("x-razorpay-event-id") || "").trim() ||
      `${eventType}:${rzOrderId}:${rzPaymentId || "n/a"}`;
    const isNew = await registerWebhookEvent(eventKey);
    if (!isNew) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    const orders = await listOrders();
    const match = orders.find((o) => o.razorpayOrderId === rzOrderId);
    if (!match) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // State transition guard: never downgrade a paid order back to failed/pending.
    if (
      match.paymentStatus === "paid" &&
      (eventType === "payment.failed" || eventType === "payment.pending")
    ) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (eventType === "payment.captured") {
      await updateOrder(
        match.orderNumber,
        {
          paymentStatus: "paid",
          status: match.status === "pending" ? "confirmed" : match.status,
          razorpayPaymentId: rzPaymentId || match.razorpayPaymentId,
        },
        `Webhook confirmed payment captured (${rzPaymentId || "n/a"}).`
      );
    } else if (eventType === "payment.failed") {
      await updateOrder(
        match.orderNumber,
        { paymentStatus: "failed" },
        `Webhook reported payment failed (${rzPaymentId || "n/a"}).`
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[razorpay/webhook] Error:", err);
    return NextResponse.json({ error: "Webhook handling failed." }, { status: 500 });
  }
}
