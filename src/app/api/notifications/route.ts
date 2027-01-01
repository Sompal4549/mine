import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import {
  isFirebaseConfigured,
  listNotifications,
} from "@/lib/fcm";
import { authOptions } from "@/lib/auth";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(
    `notifications:${clientIp(request.headers)}`,
    30,
    60_000
  );
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { searchParams } = new URL(request.url);
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;

  const session = await getServerSession(authOptions);
  const sessionEmail = session?.user?.email?.toLowerCase();
  const adminAuthorized = isAdminAuthorized(request);

  // Targeted (email-scoped) notifications require authorization:
  // either an admin caller, or the authenticated session owns that email.
  if (email) {
    const authorized = adminAuthorized || sessionEmail === email;
    if (!authorized) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const notifications = await listNotifications(email);
    return NextResponse.json({
      notifications,
      firebaseConfigured: isFirebaseConfigured(),
    });
  }

  // No email scope: public broadcast notifications only.
  // Authenticated callers may still pass ?email= to read their own scoped feed.
  const all = await listNotifications(undefined);
  const publicBroadcast = all.filter(
    (n) => !n.targetEmail && n.targetRole !== "admin"
  );
  return NextResponse.json({
    notifications: publicBroadcast,
    firebaseConfigured: isFirebaseConfigured(),
  });
}
