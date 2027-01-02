import { NextResponse } from "next/server";
import { authorizeMinRole, type AdminRole } from "@/lib/admin-auth";
import {
  addAllowedAdmin,
  getSuperAdminEmail,
  listAllowedAdmins,
  removeAllowedAdmin,
} from "@/lib/admin-allowlist";

export async function GET(request: Request) {
  const session = authorizeMinRole(request, "super_admin");
  if (!session) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }
  const admins = await listAllowedAdmins();
  return NextResponse.json({
    superAdminEmail: getSuperAdminEmail(),
    admins,
  });
}

export async function POST(request: Request) {
  const session = authorizeMinRole(request, "super_admin");
  if (!session) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }
  try {
    const body = (await request.json()) as { email?: string; role?: AdminRole };
    const entry = await addAllowedAdmin({
      email: body?.email || "",
      role: body?.role || "store_manager",
      addedBy: session.email || getSuperAdminEmail(),
    });
    return NextResponse.json({ success: true, admin: entry });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not add admin email." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = authorizeMinRole(request, "super_admin");
  if (!session) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const email = (searchParams.get("email") || "").trim();
  if (!email) {
    return NextResponse.json({ error: "email query parameter is required." }, { status: 400 });
  }
  const res = await removeAllowedAdmin(email);
  if (!res.removed) {
    return NextResponse.json({ error: res.reason || "Could not remove email." }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
