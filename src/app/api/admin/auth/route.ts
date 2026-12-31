import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionSignature,
  isAdminAuthorized,
  verifyAdminToken,
} from "@/lib/admin-auth";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

const LOGIN_RATE_LIMIT = { limit: 8, windowMs: 60_000 };

export async function GET(request: Request) {
  return NextResponse.json({
    authenticated: isAdminAuthorized(request),
  });
}

export async function POST(request: Request) {
  const rate = await checkRateLimit(`admin-login:${clientIp(request.headers)}`, LOGIN_RATE_LIMIT.limit, LOGIN_RATE_LIMIT.windowMs);
  if (!rate.success) {
    return NextResponse.json(
      { success: false, error: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }
  try {
    const body = await request.json();
    const token = typeof body?.token === "string" ? body.token : "";

    if (!verifyAdminToken(token)) {
      return NextResponse.json(
        { success: false, error: "Invalid admin access key." },
        { status: 401 }
      );
    }

    const signature = createAdminSessionSignature(process.env.ADMIN_API_TOKEN!);
    const response = NextResponse.json({ success: true });

    response.cookies.set(ADMIN_COOKIE_NAME, signature, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
