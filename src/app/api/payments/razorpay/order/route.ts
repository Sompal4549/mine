import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber, isOrderAccessAuthorized, updateOrder } from "@/lib/ecommerce-store";
import { createRazorpayRemoteOrder, getRazorpayConfig } from "@/lib/razorpay";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`payment-order:${clientIp(request.headers)}`, 10, 60_000);
  if (!rate.success) {
    return NextResponse.json({ error: "Too many payment attempts. Please try again shortly." }, { status: 429 });
  }
  try {
    const body = (await request.json()) as { orderNumber?: string; accessToken?: string };
    const orderNumber = (body.orderNumber || "").trim();
    if (!orderNumber) {
      return NextResponse.json({ error: "orderNumber is required." }, { status: 400 });
    }

    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (!isOrderAccessAuthorized(order, body.accessToken)) {
      return NextResponse.json({ error: "Payment session is not authorized for this order." }, { status: 403 });
    }
    if (order.paymentStatus === "paid") {
      return NextResponse.json({ error: "Order is already paid." }, { status: 409 });
    }

    const cfg = getRazorpayConfig();
    if (!cfg) {
      return NextResponse.json({
        configured: false,
        mode: "offline_confirmation",
        message: "Online Razorpay keys are not configured yet. Your order is saved and ready for confirmation via UPI/Bank Transfer/WhatsApp.",
      });
    }

    const rzOrder = await createRazorpayRemoteOrder({
      amountInr: order.grandTotal,
      receipt: order.orderNumber,
      notes: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
      },
    });

    await updateOrder(order.orderNumber, {
      razorpayOrderId: rzOrder.id,
      paymentStatus: "pending",
    });

    return NextResponse.json({
      configured: true,
      keyId: cfg.keyId,
      razorpayOrderId: rzOrder.id,
      amount: rzOrder.amount,
      currency: rzOrder.currency,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
    });
  } catch (err) {
    console.error("[razorpay/order] Failed:", err);
    return NextResponse.json({ error: "Could not initialize payment order." }, { status: 500 });
  }
}
