import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { listInvoiceRecords } from "@/lib/ecommerce-store";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const records = await listInvoiceRecords();
  return NextResponse.json({ records, total: records.length });
}
