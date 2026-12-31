import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { evaluateCoupon } from "@/lib/coupons";
import { listCoupons } from "@/lib/ecommerce-store";

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`coupon:${clientIp(request.headers)}`, 20, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { valid: false, discount: 0, reason: `Too many attempts. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      code?: string;
      subtotal?: number;
      makingTotal?: number;
    };
    const subtotal = Number(body.subtotal);
    const makingTotal = Number(body.makingTotal);
    if (!Number.isFinite(subtotal) || subtotal < 0) {
      return NextResponse.json({ valid: false, discount: 0, reason: "Invalid order subtotal." }, { status: 400 });
    }
    const coupons = await listCoupons();
    const result = evaluateCoupon(coupons, String(body.code || ""), subtotal, Number.isFinite(makingTotal) ? makingTotal : 0);
    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch {
    return NextResponse.json({ valid: false, discount: 0, reason: "Invalid request payload." }, { status: 400 });
  }
}
