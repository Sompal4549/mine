import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  ecommercePersistenceMode,
  getMergedCatalog,
  listAllReviews,
  listCoupons,
  listInvoiceRecords,
  listOrders,
} from "@/lib/ecommerce-store";
import { getContactSubmissions, getEnquirySubmissions } from "@/lib/submissions";
import { isRazorpayConfigured } from "@/lib/razorpay";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, invoices, catalog, coupons, reviews, contacts, enquiries] = await Promise.all([
    listOrders(),
    listInvoiceRecords(),
    getMergedCatalog(true),
    listCoupons(),
    listAllReviews(),
    getContactSubmissions().catch(() => []),
    getEnquirySubmissions().catch(() => []),
  ]);

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const orderValue = activeOrders.reduce((s, o) => s + o.grandTotal, 0);
  const paidRevenue = paidOrders.reduce((s, o) => s + o.grandTotal, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "confirmed").length;
  const lowStockCount = catalog.items.filter((i) => typeof i.stockQty === "number" && i.stockQty <= 1).length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const newLeads =
    contacts.filter((c) => c.status === "new").length +
    enquiries.filter((e) => e.status === "new").length;
  const smtpConfigured = Boolean(
    (process.env.SMTP_HOST || process.env.NEXT_PUBLIC_SMTP_HOST) &&
      (process.env.SMTP_USER || process.env.NEXT_PUBLIC_SMTP_USER) &&
      (process.env.SMTP_PASS || process.env.NEXT_PUBLIC_SMTP_PASS)
  );

  const persistence = ecommercePersistenceMode();
  const databaseUrlSet = Boolean(process.env.DATABASE_URL);
  const production = process.env.NODE_ENV === "production";

  return NextResponse.json({
    kpis: {
      totalOrders: orders.length,
      pendingOrders,
      orderValue,
      paidRevenue,
      activeProducts: catalog.items.filter((i) => i.isActive !== false).length,
      totalProducts: catalog.items.length,
      lowStockCount,
      invoicesSent: invoices.length,
      activeCoupons: coupons.filter((c) => c.active).length,
      pendingReviews,
      newLeads,
      totalContacts: contacts.length,
      totalEnquiries: enquiries.length,
    },
    readiness: {
      persistence,
      databaseUrlSet,
      smtpConfigured,
      razorpayConfigured: isRazorpayConfigured(),
      redisConfigured: Boolean(process.env.REDIS_URL && process.env.REDIS_TOKEN),
      cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
    },
    // Honest read/write source reporting so the dashboard never misleads the admin.
    ordersReadSource: "json",
    ordersWriteMode: persistence,
    databaseReadMode: production && databaseUrlSet ? "prisma-intended" : "json",
    production,
    recentOrders: orders.slice(0, 6),
    recentInvoices: invoices.slice(0, 5),
  });
}

