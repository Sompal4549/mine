import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { listOrders } from "@/lib/ecommerce-store";
import { validateEmail } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(`orders-mine:${clientIp(request.headers)}`, 20, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const email = (searchParams.get("email") || "").trim().toLowerCase();
  if (!email || !validateEmail(email)) {
    return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
  }

  const all = await listOrders();
  const orders = all
    .filter((o) => o.customerEmail.toLowerCase() === email)
    .map((order) => ({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      grandTotal: order.grandTotal,
      city: order.city,
      pincode: order.pincode,
      courierName: order.courierName ?? null,
      trackingNumber: order.trackingNumber ?? null,
      itemCount: order.items.reduce((sum, it) => sum + (it.qty || 1), 0),
      items: order.items.slice(0, 4).map((it) => ({ title: it.title, qty: it.qty })),
      createdAt: order.createdAt,
    }));

  return NextResponse.json({ orders });
}
