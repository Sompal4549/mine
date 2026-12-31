import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { listCoupons, saveCoupons } from "@/lib/ecommerce-store";
import { normalizeCouponCode, type CouponRecord, type CouponType } from "@/lib/coupons";
import { sanitizeString } from "@/lib/validation";

const VALID_TYPES: CouponType[] = ["flat", "percent_making", "percent_subtotal"];

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const coupons = await listCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<CouponRecord>;
    const code = normalizeCouponCode(String(body.code || ""));
    const type = VALID_TYPES.includes(body.type as CouponType) ? (body.type as CouponType) : "flat";
    const value = Math.max(1, Math.round(Number(body.value || 0)));
    const minSubtotal = Math.max(0, Math.round(Number(body.minSubtotal || 0)));
    const maxDiscount = Math.max(value, Math.round(Number(body.maxDiscount || value)));
    const title = sanitizeString(String(body.title || `${code} offer`), 120);

    if (!code || value <= 0) {
      return NextResponse.json({ error: "Valid coupon code and positive value are required." }, { status: 400 });
    }
    if ((type === "percent_making" || type === "percent_subtotal") && value > 50) {
      return NextResponse.json({ error: "Percentage coupons cannot exceed 50%." }, { status: 400 });
    }

    const current = [...(await listCoupons())];
    if (current.some((c) => c.code.toUpperCase() === code)) {
      return NextResponse.json({ error: `Coupon ${code} already exists.` }, { status: 409 });
    }

    const record: CouponRecord = {
      code,
      title,
      type,
      value,
      minSubtotal,
      maxDiscount,
      active: body.active !== false,
      ...(body.expiresAt ? { expiresAt: String(body.expiresAt) } : {}),
      ...(typeof body.usageLimit === "number" && body.usageLimit > 0 ? { usageLimit: Math.round(body.usageLimit) } : {}),
      usedCount: 0,
      createdAt: new Date().toISOString(),
    };
    current.unshift(record);
    await saveCoupons(current);
    return NextResponse.json({ success: true, coupon: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create coupon." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { code?: string; active?: boolean };
    const code = normalizeCouponCode(String(body.code || ""));
    const current = [...(await listCoupons())];
    const idx = current.findIndex((c) => c.code.toUpperCase() === code);
    if (idx === -1) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }
    current[idx] = { ...current[idx], active: Boolean(body.active) };
    await saveCoupons(current);
    return NextResponse.json({ success: true, coupon: current[idx] });
  } catch {
    return NextResponse.json({ error: "Could not update coupon." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const code = normalizeCouponCode(searchParams.get("code") || "");
  const current = await listCoupons();
  const next = current.filter((c) => c.code.toUpperCase() !== code);
  if (next.length === current.length) {
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  }
  await saveCoupons(next);
  return NextResponse.json({ success: true });
}
