import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSuperAdminEmail } from "@/lib/admin-allowlist";
import {
  buildOtpAuthUri,
  enableTotpRecord,
  getOrCreateTotpRecord,
  verifyTotpCode,
} from "@/lib/totp";

export async function GET(request: Request) {
  const session = getAdminSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const email = (session.email || getSuperAdminEmail()).toLowerCase();
  const rec = await getOrCreateTotpRecord(email);
  return NextResponse.json({
    email,
    enabled: rec.enabled,
    ...(rec.enabled ? {} : { secret: rec.secret, setupUri: buildOtpAuthUri(email, rec.secret) }),
  });
}

export async function POST(request: Request) {
  const session = getAdminSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { code?: string };
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const email = (session.email || getSuperAdminEmail()).toLowerCase();
    const rec = await getOrCreateTotpRecord(email);

    if (!verifyTotpCode(rec.secret, code)) {
      return NextResponse.json(
        { success: false, error: "Invalid 6-digit authenticator code. Please try again." },
        { status: 401 }
      );
    }

    if (!rec.enabled) {
      await enableTotpRecord(email);
    }
    return NextResponse.json({ success: true, verified: true, enabled: true });
  } catch {
    return NextResponse.json({ error: "Could not verify TOTP code." }, { status: 400 });
  }
}
