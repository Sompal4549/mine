import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { saveAndPushNotification } from "@/lib/fcm";
import { sanitizeString } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      title?: string;
      body?: string;
      kind?: "offer" | "rate_alert" | "broadcast" | "order";
      targetRole?: "all" | "customer" | "admin";
      deepLink?: string;
    };
    const title = sanitizeString(String(body.title || ""), 100);
    const message = sanitizeString(String(body.body || ""), 280);
    if (!title || !message) {
      return NextResponse.json({ error: "title and body are required." }, { status: 400 });
    }
    const res = await saveAndPushNotification({
      title,
      body: message,
      kind: body.kind || "broadcast",
      targetRole: body.targetRole || "customer",
      deepLink: body.deepLink?.trim() || undefined,
    });
    return NextResponse.json({ success: true, ...res });
  } catch {
    return NextResponse.json({ error: "Could not send notification." }, { status: 500 });
  }
}
