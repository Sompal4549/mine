import { NextRequest, NextResponse } from "next/server";
import { registerFcmToken } from "@/lib/fcm";
import { sanitizeEmail, sanitizeString } from "@/lib/validation";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(
    `notif-register:${clientIp(request.headers)}`,
    20,
    60_000
  );
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = (await request.json()) as {
      token?: string;
      role?: "customer" | "admin";
      userEmail?: string;
      city?: string;
      platform?: "android" | "ios" | "web";
    };
    const token = String(body.token || "").trim();
    if (!token || token.length < 16 || token.length > 200) {
      return NextResponse.json({ error: "Valid FCM device token is required." }, { status: 400 });
    }
    const role = body.role === "admin" ? "admin" : "customer";
    if (role === "admin" && !isAdminAuthorized(request)) {
      return NextResponse.json({ error: "Admin token registration requires admin authorization." }, { status: 401 });
    }
    const platform: "android" | "ios" | "web" =
      body.platform === "ios" || body.platform === "web" ? body.platform : "android";

    await registerFcmToken({
      token,
      role,
      userEmail: body.userEmail ? sanitizeEmail(body.userEmail) : undefined,
      city: body.city ? sanitizeString(body.city, 80) : undefined,
      platform,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not register device token." }, { status: 500 });
  }
}
