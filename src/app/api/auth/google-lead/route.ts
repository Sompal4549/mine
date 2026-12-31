import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { sanitizeEmail, sanitizeName, sanitizePhone, sanitizeString, validateEmail } from "@/lib/validation";
import { upsertLead } from "@/lib/ecommerce-store";

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`lead:${clientIp(request.headers)}`, 15, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
      locale?: string;
      avatarUrl?: string;
      provider?: "google" | "email" | "mobile_app";
      location?: string;
    };

    const email = sanitizeEmail(body.email);
    const name = sanitizeName(body.name) || email.split("@")[0];
    const phone = sanitizePhone(body.phone || "");
    const address = sanitizeString(String(body.address || ""), 300);
    const city = sanitizeString(String(body.city || ""), 80);
    const state = sanitizeString(String(body.state || ""), 80);
    const postalCode = sanitizeString(String(body.postalCode || ""), 20);
    const country = sanitizeString(String(body.country || ""), 80);
    const locale = sanitizeString(String(body.locale || ""), 20);
    const ipCity = request.headers.get("x-vercel-ip-city") || "";
    const ipRegion = request.headers.get("x-vercel-ip-country-region") || "";
    const ipCountry = request.headers.get("x-vercel-ip-country") || "";
    const headerLoc = [ipCity, ipRegion, ipCountry].filter(Boolean).join(", ");
    const location = sanitizeString(String(body.location || headerLoc || ""), 120);
    const avatarUrl =
      typeof body.avatarUrl === "string" && body.avatarUrl.startsWith("https://")
        ? body.avatarUrl.trim().slice(0, 400)
        : undefined;

    if (!email || !validateEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const provider = body.provider === "google" ? "google" : "mobile_app";
    const lead = await upsertLead({
      name,
      email,
      phone: phone || undefined,
      address: address || undefined,
      city: city || ipCity || undefined,
      state: state || ipRegion || undefined,
      postalCode: postalCode || undefined,
      country: country || ipCountry || undefined,
      locale: locale || undefined,
      avatarUrl,
      provider,
      source: provider === "google" ? "mobile_google_signin" : "mobile_email_signin",
      location: location || undefined,
    });

    return NextResponse.json({ success: true, lead });
  } catch {
    return NextResponse.json({ error: "Could not save user lead." }, { status: 500 });
  }
}
