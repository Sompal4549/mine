import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber, isOrderAccessAuthorized, updateOrder } from "@/lib/ecommerce-store";
import { getRazorpayConfig, verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`payment-verify:${clientIp(request.headers)}`, 10, 60_000);
  if (!rate.success) {
    return NextResponse.json({ error: "Too many verification attempts. Please try again shortly." }, { status: 429 });
  }
  const cfg = getRazorpayConfig();
  if (!cfg) {
    return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      accessToken?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (!body.orderNumber || !body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
      return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
    }

    const order = await getOrderByNumber(body.orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (!isOrderAccessAuthorized(order, body.accessToken)) {
      return NextResponse.json({ error: "Payment session is not authorized for this order." }, { status: 403 });
    }
    if (order.razorpayOrderId && order.razorpayOrderId !== body.razorpay_order_id) {
      return NextResponse.json({ error: "Razorpay order mismatch." }, { status: 400 });
    }

    const valid = verifyRazorpayPaymentSignature(
      body.razorpay_order_id,
      body.razorpay_payment_id,
      body.razorpay_signature,
      cfg.keySecret
    );
    if (!valid) {
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    const updated = await updateOrder(
      order.orderNumber,
      {
        paymentStatus: "paid",
        status: order.status === "pending" ? "confirmed" : order.status,
        razorpayOrderId: body.razorpay_order_id,
        razorpayPaymentId: body.razorpay_payment_id,
      },
      `Payment verified via Razorpay (${body.razorpay_payment_id}).`
    );

    return NextResponse.json({ success: true, order: updated });
  } catch (err) {
    console.error("[razorpay/verify] Failed:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
