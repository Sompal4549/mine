import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import galleryData from "@/data/gallery.json";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { sanitizeName, sanitizeEmail, sanitizePhone, sanitizeString, validateEmail } from "@/lib/validation";
import {
  FALLBACK_RATES,
  getProductPricingSpec,
  getRateForPurity,
  parseMetalRatesResponse,
} from "@/lib/pricing";
import { STORE_BRANCHES, INDIAN_STATES, type InvoiceLineItem, type InvoicePayload } from "@/lib/invoice-types";
import { sendInvoiceOrEstimateEmail, sendAdminEstimateNotification } from "@/lib/invoice-email";
import { calcInvoiceTotals } from "@/lib/invoice-types";
import { recordInvoice } from "@/lib/ecommerce-store";

const RATE_LIMIT = { limit: 6, windowMs: 60_000 };
const MAX_ITEMS = 30;
const MAX_QTY_PER_ITEM = 20;

interface EstimateItemInput {
  productId?: string;
  qty?: number;
  size?: string;
}

async function getLiveOrFallbackRates(requestOrigin: string) {
  try {
    const res = await fetch(`${requestOrigin}/api/metal-rates`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return parseMetalRatesResponse(await res.json());
  } catch {
    // fall back to indicative rates
  }
  return FALLBACK_RATES;
}

export async function POST(request: NextRequest) {
  try {
    const rate = await checkRateLimit(`estimate:${clientIp(request.headers)}`, RATE_LIMIT.limit, RATE_LIMIT.windowMs);
    if (!rate.success) {
      return NextResponse.json(
        { error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = (await request.json()) as {
      productId?: string;
      items?: EstimateItemInput[];
      name?: string;
      email?: string;
      phone?: string;
      size?: string;
      state?: string;
      giftWrap?: boolean;
      giftMessage?: string;
    };

    const requestedItems: EstimateItemInput[] =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items.slice(0, MAX_ITEMS)
        : body.productId
          ? [{ productId: body.productId, qty: 1, size: body.size }]
          : [];

    if (requestedItems.length === 0) {
      return NextResponse.json({ error: "No items provided for estimate." }, { status: 400 });
    }

    const cleanName = sanitizeName(body.name);
    const cleanEmail = sanitizeEmail(body.email);
    const cleanPhone = sanitizePhone(body.phone || "");
    if (!cleanName) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!cleanEmail || !validateEmail(cleanEmail)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const origin = new URL(request.url).origin;
    const liveRates = await getLiveOrFallbackRates(origin);
    const productsById = new Map(galleryData.items.map((i) => [i.id, i]));

    const lineItems: InvoiceLineItem[] = [];
    for (const entry of requestedItems) {
      if (!entry.productId) continue;
      const product = productsById.get(entry.productId);
      if (!product) continue;
      const spec = getProductPricingSpec(product);
      const ratePerGram = getRateForPurity(spec.purity, liveRates);
      const qty = Math.min(MAX_QTY_PER_ITEM, Math.max(1, Math.round(Number(entry.qty) || 1)));
      const cleanSize = typeof entry.size === "string" ? entry.size.trim().slice(0, 20) : "";

      lineItems.push({
        id: product.id,
        description: cleanSize ? `${product.title} (Size: ${cleanSize})` : product.title,
        sku: spec.sku,
        hsnCode: spec.hsnCode,
        purity: spec.purity,
        huid: "BIS HUID",
        grossWeight: spec.grossWeightGrams,
        lessStoneWeight: spec.lessStoneGrams,
        netWeight: spec.netWeightGrams,
        ratePerGram,
        makingChargeType: spec.makingChargeType,
        makingChargeValue: spec.makingChargeValue,
        stoneValue: spec.stoneValue,
        qty,
      });
    }

    if (lineItems.length === 0) {
      return NextResponse.json({ error: "No valid products found for estimate." }, { status: 404 });
    }

    const today = new Date();
    const valid = new Date(today);
    valid.setDate(today.getDate() + 7);
    const branch = STORE_BRANCHES[0];
    const branchStateLabel = `${branch.state} (${branch.stateCode})`;
    const customerState = body.state && INDIAN_STATES.includes(body.state) ? body.state : branchStateLabel;
    const supplyType = customerState === branchStateLabel ? "intra" : "inter";
    const mmdd = `${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;
    const estNo = `SSJ/EST/${String(today.getFullYear()).slice(-2)}-${mmdd}-${randomInt(1000, 9999)}`;
    const cleanGiftMsg = sanitizeString(String(body.giftMessage || ""), 200);

    const payload: InvoicePayload = {
      docType: "estimate",
      docNumber: estNo,
      issueDate: today.toISOString().split("T")[0],
      validUntil: valid.toISOString().split("T")[0],
      supplyType,
      branchId: branch.id,
      sellerName: "Shri Swami Jewellers",
      sellerAddress: branch.address,
      sellerState: branchStateLabel,
      sellerGstin: branch.gstin,
      sellerBisLicense: branch.bisLicense,
      sellerPhone: branch.phone,
      sellerEmail: branch.email,
      customerName: cleanName,
      customerPhone: cleanPhone || "—",
      customerEmail: cleanEmail,
      customerAddress: "",
      customerState,
      customerPan: "",
      customerGstin: "",
      items: lineItems,
      discount: 0,
      oldGoldWeight: 0,
      oldGoldPurity: "22K Old Gold",
      oldGoldDeduction: 0,
      paymentMode: "Estimate / Quotation",
      paymentRef: "",
      advancePaid: 0,
      notes: `${
        liveRates.isLive
          ? "Calculated using live IBJA benchmark metal rates. Valid for 7 days subject to market rate movement."
          : "Calculated using indicative gold/silver rates. Final billing will be on exact hallmarked weight and live rate at confirmation."
      }${
        body.giftWrap
          ? ` Gift packaging requested (complimentary maroon & gold box)${
              cleanGiftMsg ? ` — Gift card message: "${cleanGiftMsg}"` : "."
            }`
          : ""
      }`,
      terms:
        "1. This is an official price estimate, not a tax invoice. 2. Making charges and final weight may vary slightly upon customization or sizing. 3. All gold ornaments are BIS Hallmarked.",
    };

    // Send customer estimate (without self-CC) + dedicated Admin Alert email so
    // Gmail/Outlook deliver a separate inbox alert with customer details & Reply-To.
    await sendInvoiceOrEstimateEmail(payload, false);
    const invTotals = calcInvoiceTotals(payload);
    await recordInvoice({
      id: `inv_${Date.now()}_${randomInt(100, 999)}`,
      docType: "estimate",
      docNumber: estNo,
      customerName: cleanName,
      customerEmail: cleanEmail,
      customerPhone: cleanPhone || "—",
      supplyType,
      grandTotal: invTotals.grandTotal,
      source: "customer_web",
      payload,
      createdAt: new Date().toISOString(),
    }).catch((recErr) => console.error("[estimate] Failed to log estimate history:", recErr));
    let adminNotified = false;
    try {
      const adminRes = await sendAdminEstimateNotification(payload);
      adminNotified = !adminRes.skipped;
    } catch (adminErr) {
      console.error("[estimate] Failed to send admin notification:", adminErr);
    }
    return NextResponse.json({ success: true, estimateNumber: estNo, adminNotified });
  } catch (err) {
    console.error("[estimate] Failed to process estimate request:", err);
    return NextResponse.json(
      { error: "Could not send estimate email right now. Please try again shortly or reach us on WhatsApp." },
      { status: 500 }
    );
  }
}
