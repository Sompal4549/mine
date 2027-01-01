import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { addRateAlert, listRateAlerts, saveAndPushNotification } from "@/lib/fcm";
import { sanitizeEmail, sanitizePhone, validateEmail } from "@/lib/validation";

export async function GET() {
  const alerts = await listRateAlerts();
  return NextResponse.json({ count: alerts.filter((a) => a.active).length });
}

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`ratealert:${clientIp(request.headers)}`, 10, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }
  try {
    const body = (await request.json()) as {
      email?: string;
      phone?: string;
      purity?: string;
      targetPrice?: number;
    };
    const email = sanitizeEmail(body.email);
    const phone = sanitizePhone(body.phone || "");
    const purity = (["24K", "22K", "18K", "925"].includes(String(body.purity))
      ? body.purity
      : "22K") as "24K" | "22K" | "18K" | "925";
    const targetPrice = Number(body.targetPrice);

    if (!email || !validateEmail(email) || !Number.isFinite(targetPrice) || targetPrice <= 0) {
      return NextResponse.json(
        { error: "Valid email and target rate per gram are required." },
        { status: 400 }
      );
    }

    const alert = await addRateAlert({ email, phone: phone || undefined, purity, targetPrice });
    await saveAndPushNotification({
      title: `Gold Rate Alert Set (${purity})`,
      body: `We'll alert you when ${purity} reaches ₹${Math.round(targetPrice).toLocaleString("en-IN")}/g.`,
      kind: "rate_alert",
      targetRole: "customer",
      targetEmail: email,
    }).catch(() => undefined);

    return NextResponse.json({ success: true, alert });
  } catch {
    return NextResponse.json({ error: "Could not save rate alert." }, { status: 500 });
  }
}
