import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createGoogleAdminToken } from "@/lib/admin-auth";
import { getAdminRoleByEmail } from "@/lib/admin-allowlist";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

interface GoogleUserInfo {
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  picture?: string;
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
    const body = (await request.json()) as { idToken?: string; accessToken?: string };
    const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";
    const accessToken = typeof body?.accessToken === "string" ? body.accessToken.trim() : "";

    if (!idToken && !accessToken) {
      return NextResponse.json(
        { success: false, error: "Google token (idToken or accessToken) is required." },
        { status: 400 }
      );
    }

    let info: GoogleUserInfo | null = null;

    if (idToken) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (verifyRes.ok) {
        info = (await verifyRes.json()) as GoogleUserInfo;
      }
    }

    // Android GoogleSignIn often omits idToken when no Web serverClientId is set,
    // while always returning a valid OAuth accessToken we can verify server-side.
    if (!info && accessToken) {
      const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(6000),
      });
      if (userInfoRes.ok) {
        info = (await userInfoRes.json()) as GoogleUserInfo;
      }
    }

    if (!info) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired Google token." },
        { status: 401 }
      );
    }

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
      avatarUrl: info.picture || null,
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
