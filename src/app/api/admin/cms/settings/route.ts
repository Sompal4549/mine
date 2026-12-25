import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getSiteSettings, saveSiteSettings, validateSiteSettings, type CmsSiteSettings } from "@/lib/cms";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: await getSiteSettings() });
}

export async function PUT(request: Request) {
  if (!isAdminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json()) as { settings?: CmsSiteSettings };
    if (!validateSiteSettings(body.settings)) {
      return NextResponse.json({ error: "Header, footer and SEO settings are required." }, { status: 400 });
    }
    await saveSiteSettings(body.settings);
    return NextResponse.json({ success: true, settings: await getSiteSettings() });
  } catch {
    return NextResponse.json({ error: "Could not save site settings." }, { status: 400 });
  }
}
