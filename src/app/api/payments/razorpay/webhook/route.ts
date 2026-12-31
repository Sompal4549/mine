import { NextRequest, NextResponse } from "next/server";
import { listOrders, updateOrder } from "@/lib/ecommerce-store";
import { getRazorpayConfig, verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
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

    const payment = event.payload?.payment?.entity;
    const rzOrderId = payment?.order_id;
    const rzPaymentId = payment?.id;
    if (!rzOrderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const orders = await listOrders();
    const match = orders.find((o) => o.razorpayOrderId === rzOrderId);
    if (!match) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (event.event === "payment.captured") {
      await updateOrder(
        match.orderNumber,
        {
          paymentStatus: "paid",
          status: match.status === "pending" ? "confirmed" : match.status,
          razorpayPaymentId: rzPaymentId || match.razorpayPaymentId,
        },
        `Webhook confirmed payment captured (${rzPaymentId || "n/a"}).`
      );
    } else if (event.event === "payment.failed" && match.paymentStatus !== "paid") {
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
