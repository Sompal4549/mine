import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { validateEmail } from "@/lib/validation";
import { sendInvoiceOrEstimateEmail } from "@/lib/invoice-email";
import type { InvoicePayload } from "@/lib/invoice-types";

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
    if (!validateEmail(payload.customerEmail.trim())) {
      return NextResponse.json({ error: "Please enter a valid customer email address." }, { status: 400 });
    }
    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      return NextResponse.json({ error: "Add at least one jewellery item before sending." }, { status: 400 });
    }

    const result = await sendInvoiceOrEstimateEmail(payload, body.ccAdmin !== false);
    return NextResponse.json({ success: true, messageId: result.messageId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to send email.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
