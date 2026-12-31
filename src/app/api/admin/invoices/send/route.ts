import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { validateEmail } from "@/lib/validation";
import { sendInvoiceOrEstimateEmail } from "@/lib/invoice-email";
import { calcInvoiceTotals, type InvoicePayload } from "@/lib/invoice-types";
import { recordInvoice } from "@/lib/ecommerce-store";

const MAX_ITEMS = 50;

function isNonNegativeFinite(value: unknown): boolean {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { payload?: InvoicePayload; ccAdmin?: boolean };
    const payload = body?.payload;
    if (!payload || !payload.customerName?.trim() || !payload.customerEmail?.trim()) {
      return NextResponse.json({ error: "Customer name and email are required." }, { status: 400 });
    }
    if (payload.docType !== "invoice" && payload.docType !== "estimate") {
      return NextResponse.json({ error: "Invalid document type." }, { status: 400 });
    }
    if (payload.supplyType !== "intra" && payload.supplyType !== "inter") {
      return NextResponse.json({ error: "Invalid supply type." }, { status: 400 });
    }
    if (!validateEmail(payload.customerEmail.trim())) {
      return NextResponse.json({ error: "Please enter a valid customer email address." }, { status: 400 });
    }
    if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > MAX_ITEMS) {
      return NextResponse.json({ error: `Provide between 1 and ${MAX_ITEMS} jewellery items.` }, { status: 400 });
    }
    for (const item of payload.items) {
      if (
        !isNonNegativeFinite(item.grossWeight) ||
        !isNonNegativeFinite(item.netWeight) ||
        !isNonNegativeFinite(item.ratePerGram) ||
        !isNonNegativeFinite(item.makingChargeValue) ||
        !isNonNegativeFinite(item.stoneValue) ||
        !Number.isFinite(item.qty) ||
        item.qty < 1 ||
        item.qty > 100
      ) {
        return NextResponse.json({ error: "All item weights, rates, charges, and quantities must be valid non-negative numbers." }, { status: 400 });
      }
    }
    if (
      !isNonNegativeFinite(payload.discount) ||
      !isNonNegativeFinite(payload.oldGoldDeduction) ||
      !isNonNegativeFinite(payload.advancePaid)
    ) {
      return NextResponse.json({ error: "Discount, exchange, and advance amounts must be non-negative." }, { status: 400 });
    }

    const result = await sendInvoiceOrEstimateEmail(payload, body.ccAdmin !== false);
    const totals = calcInvoiceTotals(payload);
    await recordInvoice({
      id: `inv_${Date.now()}_${randomInt(100, 999)}`,
      docType: payload.docType,
      docNumber: payload.docNumber,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      customerPhone: payload.customerPhone || "—",
      supplyType: payload.supplyType,
      grandTotal: totals.grandTotal,
      source: "admin",
      messageId: result.messageId,
      payload,
      createdAt: new Date().toISOString(),
    }).catch((err) => console.error("[admin/invoices/send] History log skipped:", err));
    return NextResponse.json({ success: true, messageId: result.messageId });
  } catch (err) {
    console.error("[admin/invoices/send] Failed:", err);
    const msg = err instanceof Error ? err.message : "Failed to send email.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
