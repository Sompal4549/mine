import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { getOrderByNumber } from "@/lib/ecommerce-store";

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(`track:${clientIp(request.headers)}`, 20, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const orderNumber = (searchParams.get("orderNumber") || "").trim();
  const contact = (searchParams.get("contact") || "").trim().toLowerCase();

  if (!orderNumber || !contact) {
    return NextResponse.json(
      { error: "Please enter both your Order Number and registered Phone or Email." },
      { status: 400 }
    );
  }

  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found. Please check your Order Number." }, { status: 404 });
  }

  const phoneDigits = order.customerPhone.replace(/\D/g, "");
  const contactDigits = contact.replace(/\D/g, "");
  const matchesEmail = order.customerEmail.toLowerCase() === contact;
  const matchesPhone =
    contactDigits.length >= 10 &&
    (phoneDigits === contactDigits || phoneDigits.endsWith(contactDigits));

  if (!matchesEmail && !matchesPhone) {
    return NextResponse.json(
      { error: "Verification failed. Enter the email or phone number used for this order." },
      { status: 403 }
    );
  }

  // Return safe customer view (redact PAN / internal notes if any)
  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      city: order.city,
      pincode: order.pincode,
      customerState: order.customerState,
      supplyType: order.supplyType,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      courierName: order.courierName ?? null,
      trackingNumber: order.trackingNumber ?? null,
      items: order.items,
      subtotalBeforeDiscount: order.subtotalBeforeDiscount,
      couponCode: order.couponCode ?? null,
      discount: order.discount,
      taxableSubtotal: order.taxableSubtotal,
      cgst: order.cgst,
      sgst: order.sgst,
      igst: order.igst,
      grandTotal: order.grandTotal,
      giftWrap: order.giftWrap,
      timeline: order.timeline,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    },
  });
}
