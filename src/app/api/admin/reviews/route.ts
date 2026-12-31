import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { deleteReview, listAllReviews, moderateReview } from "@/lib/ecommerce-store";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const reviews = await listAllReviews();
  return NextResponse.json({ reviews });
}

export async function PATCH(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { id?: string; status?: "approved" | "rejected" | "pending" };
    if (!body.id || !["approved", "rejected", "pending"].includes(String(body.status))) {
      return NextResponse.json({ error: "Valid id and status required." }, { status: 400 });
    }
    const updated = await moderateReview(body.id, body.status as "approved" | "rejected" | "pending");
    if (!updated) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, review: updated });
  } catch {
    return NextResponse.json({ error: "Could not moderate review." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) return NextResponse.json({ error: "id is required." }, { status: 400 });
  const ok = await deleteReview(id);
  if (!ok) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  return NextResponse.json({ success: true });
}
