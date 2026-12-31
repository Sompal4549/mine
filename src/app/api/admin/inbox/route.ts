import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { listLeads } from "@/lib/ecommerce-store";
import {
  getContactSubmissions,
  getEnquirySubmissions,
  updateSubmissionStatus,
} from "@/lib/submissions";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [contacts, enquiries, leads] = await Promise.all([
    getContactSubmissions().catch(() => []),
    getEnquirySubmissions().catch(() => []),
    listLeads().catch(() => []),
  ]);
  return NextResponse.json({ contacts, enquiries, leads });
}

export async function PATCH(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      kind?: "contact" | "enquiry";
      id?: string;
      status?: string;
    };
    if ((body.kind !== "contact" && body.kind !== "enquiry") || !body.id || !body.status) {
      return NextResponse.json({ error: "kind, id, and status are required." }, { status: 400 });
    }
    const ok = await updateSubmissionStatus(body.kind, body.id, body.status);
    if (!ok) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not update submission status." }, { status: 500 });
  }
}
