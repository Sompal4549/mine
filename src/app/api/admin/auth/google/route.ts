import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createGoogleAdminToken } from "@/lib/admin-auth";
import { getAdminRoleByEmail } from "@/lib/admin-allowlist";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

interface TokenInfoResponse {
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  picture?: string;
  aud?: string;
  exp?: string;
}

export async function POST(request: Request) {
  const rate = await checkRateLimit(`admin-google:${clientIp(request.headers)}`, 12, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { success: false, error: `Too many login attempts. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { idToken?: string };
    const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";
    if (!idToken) {
      return NextResponse.json({ success: false, error: "Google ID token is required." }, { status: 400 });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!verifyRes.ok) {
      return NextResponse.json({ success: false, error: "Invalid or expired Google token." }, { status: 401 });
    }

    const info = (await verifyRes.json()) as TokenInfoResponse;
    const email = (info.email || "").trim().toLowerCase();
    const verified = info.email_verified === true || info.email_verified === "true";

    if (!email || !verified) {
      return NextResponse.json(
        { success: false, error: "Only verified Google email accounts are allowed." },
        { status: 401 }
      );
    }

    const role = await getAdminRoleByEmail(email);
    if (!role) {
      return NextResponse.json(
        {
          success: false,
          error: `${email} is not authorized as an admin. Ask Super Admin to add this Gmail first.`,
        },
        { status: 403 }
      );
    }

    const token = createGoogleAdminToken(email, role);
    const response = NextResponse.json({
      success: true,
      token,
      email,
      name: info.name || email.split("@")[0],
      role,
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("[admin/auth/google] Failed:", err);
    return NextResponse.json(
      { success: false, error: "Could not verify Google sign-in right now." },
      { status: 500 }
    );
  }
}
