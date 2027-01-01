import { NextResponse } from "next/server";
import { isAdminAuthorized, authorizeMinRole } from "@/lib/admin-auth";
import {
  cancelOrderAndRestoreStock,
  getOrderByNumber,
  listOrders,
  updateOrder,
  type OrderStatus,
  type PaymentStatus,
  type StoredOrder,
} from "@/lib/ecommerce-store";
import { sanitizeString } from "@/lib/validation";
import { saveAndPushNotification } from "@/lib/fcm";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "crafting",
  "hallmarking",
  "shipped",
  "delivered",
  "cancelled",
];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "pending", "paid", "failed", "refunded"];

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const statusFilter = (searchParams.get("status") || "").trim();
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  let orders = await listOrders();
  if (statusFilter && statusFilter !== "all") {
    orders = orders.filter((o) => o.status === statusFilter);
  }
  if (q) {
    orders = orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
    );
  }
  return NextResponse.json({ orders, total: orders.length });
}

export async function PATCH(request: Request) {
  const session = authorizeMinRole(request, "store_manager");
  if (!session) {
    const authorized = isAdminAuthorized(request);
    return NextResponse.json(
      { error: authorized ? "Forbidden: store manager role required." : "Unauthorized" },
      { status: authorized ? 403 : 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      status?: string;
      paymentStatus?: string;
      courierName?: string;
      trackingNumber?: string;
      notes?: string;
      timelineNote?: string;
    };

    const orderNumber = (body.orderNumber || "").trim();
    if (!orderNumber) {
      return NextResponse.json({ error: "orderNumber is required." }, { status: 400 });
    }

    const current = await getOrderByNumber(orderNumber);
    if (!current) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    const currentStatus = current.status;

    const patch: Parameters<typeof updateOrder>[1] = {};
    const notes: string[] = [];

    if (body.status && VALID_STATUSES.includes(body.status as OrderStatus)) {
      patch.status = body.status as OrderStatus;
      notes.push(`Status updated to ${body.status.toUpperCase()}`);
    }
    if (body.paymentStatus && VALID_PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)) {
      patch.paymentStatus = body.paymentStatus as PaymentStatus;
      notes.push(`Payment marked ${body.paymentStatus.toUpperCase()}`);
    }
    if (typeof body.courierName === "string") {
      patch.courierName = sanitizeString(body.courierName, 80);
    }
    if (typeof body.trackingNumber === "string") {
      patch.trackingNumber = sanitizeString(body.trackingNumber, 80);
      if (patch.trackingNumber) notes.push(`Tracking #${patch.trackingNumber}`);
    }
    if (typeof body.notes === "string") {
      patch.notes = sanitizeString(body.notes, 500);
    }

    const timelineNote = body.timelineNote
      ? sanitizeString(body.timelineNote, 200)
      : notes.length > 0
        ? notes.join(" · ")
        : undefined;

    const isCancellation =
      patch.status === "cancelled" && currentStatus !== "cancelled";

    let updated: StoredOrder | null = null;

    if (isCancellation) {
      updated = await cancelOrderAndRestoreStock(orderNumber);
    } else {
      updated = await updateOrder(orderNumber, patch, timelineNote);
    }
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (patch.status) {
      await saveAndPushNotification({
        title: `Order ${updated.orderNumber}: ${updated.status.toUpperCase()}`,
        body: timelineNote || `Your order status is now ${updated.status}.`,
        kind: "order",
        targetRole: "customer",
        targetEmail: updated.customerEmail,
        deepLink: `/track-order?order=${encodeURIComponent(updated.orderNumber)}`,
      }).catch(() => undefined);
    }
    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}
