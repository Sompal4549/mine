import { randomBytes, randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { sanitizeEmail, sanitizeName, sanitizePhone, sanitizeString, validateEmail, validatePhone } from "@/lib/validation";
import {
  FALLBACK_RATES,
  calculatePriceBreakdown,
  getProductPricingSpec,
  parseMetalRatesResponse,
} from "@/lib/pricing";
import { INDIAN_STATES, STORE_BRANCHES } from "@/lib/invoice-types";
import { applyDiscountWithGst, evaluateCoupon } from "@/lib/coupons";
import {
  createOrder,
  decrementStockForOrder,
  getMergedCatalog,
  incrementCouponUsage,
  listCoupons,
  type PaymentMethod,
  type StoredOrder,
  type StoredOrderItem,
} from "@/lib/ecommerce-store";
import { sendOrderEmails } from "@/lib/order-email";
import { isRazorpayConfigured } from "@/lib/razorpay";

const MAX_ITEMS = 30;
const MAX_QTY = 20;
const ALLOWED_METHODS: PaymentMethod[] = ["razorpay", "bank_transfer", "cod", "whatsapp"];

interface OrderItemInput {
  productId?: string;
  qty?: number;
  size?: string;
}

async function getLiveOrFallbackRates(origin: string) {
  try {
    const res = await fetch(`${origin}/api/metal-rates`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return parseMetalRatesResponse(await res.json());
  } catch {
    // use indicative fallback rates
  }
  return FALLBACK_RATES;
}

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`order:${clientIp(request.headers)}`, 8, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = (await request.json()) as {
      items?: OrderItemInput[];
      name?: string;
      email?: string;
      phone?: string;
      pan?: string;
      gstin?: string;
      address?: string;
      city?: string;
      pincode?: string;
      state?: string;
      couponCode?: string;
      giftWrap?: boolean;
      giftMessage?: string;
      paymentMethod?: string;
      notes?: string;
    };

    const reqItems = Array.isArray(body.items) ? body.items.slice(0, MAX_ITEMS) : [];
    if (reqItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const customerName = sanitizeName(body.name);
    const customerEmail = sanitizeEmail(body.email);
    const customerPhone = sanitizePhone(body.phone);
    const shippingAddress = sanitizeString(String(body.address || ""), 300);
    const city = sanitizeString(String(body.city || ""), 80);
    const pincode = String(body.pincode || "").replace(/\D/g, "").slice(0, 6);
    const customerPan = sanitizeString(String(body.pan || ""), 12).toUpperCase();
    const customerGstin = sanitizeString(String(body.gstin || ""), 20).toUpperCase();
    const giftMessage = sanitizeString(String(body.giftMessage || ""), 200);
    const notes = sanitizeString(String(body.notes || ""), 400);

    if (!customerName) return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    if (!customerEmail || !validateEmail(customerEmail)) {
      return NextResponse.json({ error: "Valid email address is required." }, { status: 400 });
    }
    if (!customerPhone || !validatePhone(customerPhone)) {
      return NextResponse.json({ error: "Valid phone number is required." }, { status: 400 });
    }
    if (!shippingAddress || !city || pincode.length !== 6) {
      return NextResponse.json({ error: "Valid shipping address, city, and 6-digit PIN code are required." }, { status: 400 });
    }

    const method = (ALLOWED_METHODS.includes(body.paymentMethod as PaymentMethod)
      ? body.paymentMethod
      : "bank_transfer") as PaymentMethod;

    const catalog = await getMergedCatalog(false);
    const byId = new Map(catalog.items.map((i) => [i.id, i]));
    const liveRates = await getLiveOrFallbackRates(new URL(request.url).origin);

    const orderItems: StoredOrderItem[] = [];
    let metalTotal = 0;
    let makingTotal = 0;
    let stoneTotal = 0;
    let subtotalBeforeDiscount = 0;

    for (const entry of reqItems) {
      if (!entry.productId) continue;
      const product = byId.get(entry.productId);
      if (!product) continue;
      const qty = Math.min(MAX_QTY, Math.max(1, Math.round(Number(entry.qty) || 1)));
      if (typeof product.stockQty === "number" && product.stockQty < qty) {
        return NextResponse.json(
          { error: `"${product.title}" currently has only ${product.stockQty} available in stock.` },
          { status: 409 }
        );
      }

      const spec = getProductPricingSpec(product);
      const bd = calculatePriceBreakdown(spec, liveRates);
      const cleanSize = typeof entry.size === "string" ? sanitizeString(entry.size, 20) : "";

      metalTotal += bd.metalValue * qty;
      makingTotal += bd.makingCharges * qty;
      stoneTotal += bd.stoneValue * qty;
      subtotalBeforeDiscount += bd.subtotal * qty;

      orderItems.push({
        productId: product.id,
        title: product.title,
        sku: spec.sku,
        purity: spec.purity,
        hsnCode: spec.hsnCode,
        ...(cleanSize ? { size: cleanSize } : {}),
        qty,
        grossWeight: spec.grossWeightGrams,
        lessStoneWeight: spec.lessStoneGrams,
        netWeight: spec.netWeightGrams,
        ratePerGram: bd.metalRatePerGram,
        makingChargeType: spec.makingChargeType,
        makingChargeValue: spec.makingChargeValue,
        makingAmount: bd.makingCharges,
        stoneValue: bd.stoneValue,
        lineSubtotal: bd.subtotal,
        image: product.image,
      });
    }

    if (orderItems.length === 0) {
      return NextResponse.json({ error: "No valid catalog items found." }, { status: 404 });
    }

    const branch = STORE_BRANCHES[0];
    const branchStateLabel = `${branch.state} (${branch.stateCode})`;
    const customerState = body.state && INDIAN_STATES.includes(body.state) ? body.state : branchStateLabel;
    const supplyType: "intra" | "inter" = customerState === branchStateLabel ? "intra" : "inter";

    let appliedCoupon: string | undefined;
    let discount = 0;
    if (body.couponCode?.trim()) {
      const coupons = await listCoupons();
      const evalRes = evaluateCoupon(coupons, body.couponCode, subtotalBeforeDiscount, makingTotal);
      if (evalRes.valid) {
        appliedCoupon = evalRes.code;
        discount = evalRes.discount;
      }
    }

    const gst = applyDiscountWithGst(subtotalBeforeDiscount, discount, supplyType);

    if (gst.grandTotal >= 200000 && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(customerPan)) {
      return NextResponse.json(
        { error: "Valid PAN card number (e.g. ABCDE1234F) is mandatory for jewellery orders of ₹2,00,000 or more (IT Rule 114B)." },
        { status: 400 }
      );
    }

    const now = new Date();
    const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const orderNumber = `SSJ/ORD/${String(now.getFullYear()).slice(-2)}-${mmdd}-${randomInt(1000, 9999)}`;
    const iso = now.toISOString();

    const order: StoredOrder = {
      id: `ord_${Date.now()}_${randomInt(1000, 9999)}`,
      accessToken: randomBytes(24).toString("hex"),
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      ...(customerPan ? { customerPan } : {}),
      ...(customerGstin ? { customerGstin } : {}),
      shippingAddress,
      city,
      pincode,
      customerState,
      supplyType,
      items: orderItems,
      metalTotal,
      makingTotal,
      stoneTotal,
      subtotalBeforeDiscount,
      ...(appliedCoupon ? { couponCode: appliedCoupon } : {}),
      discount: gst.discount,
      taxableSubtotal: gst.taxableSubtotal,
      cgst: gst.cgst,
      sgst: gst.sgst,
      igst: gst.igst,
      grandTotal: gst.grandTotal,
      giftWrap: Boolean(body.giftWrap),
      ...(body.giftWrap && giftMessage ? { giftMessage } : {}),
      paymentMethod: method,
      paymentStatus: "unpaid",
      status: "pending",
      ...(notes ? { notes } : {}),
      isLiveRates: liveRates.isLive,
      timeline: [
        {
          status: "pending",
          note: `Order placed via ${method === "razorpay" && isRazorpayConfigured() ? "Online Checkout" : method.replace("_", " ").toUpperCase()}.`,
          at: iso,
        },
      ],
      createdAt: iso,
      updatedAt: iso,
    };

    await createOrder(order);
    await decrementStockForOrder(orderItems.map((i) => ({ productId: i.productId, qty: i.qty })));
    if (appliedCoupon) {
      await incrementCouponUsage(appliedCoupon);
    }

    const emailResult = await sendOrderEmails(order);

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      grandTotal: order.grandTotal,
      discount: order.discount,
      couponCode: order.couponCode ?? null,
      paymentMethod: order.paymentMethod,
      razorpayConfigured: isRazorpayConfigured(),
      emailSent: emailResult.customerSent,
      adminNotified: emailResult.adminSent,
      // Never return the full order object: it contains billing data and internal notes.
      accessToken: order.accessToken,
    });
  } catch (err) {
    console.error("[orders] Failed:", err);
    return NextResponse.json({ error: "Could not place your order right now." }, { status: 500 });
  }
}
