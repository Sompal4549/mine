import type { Metadata } from "next";
import AdminInvoicesView from "@/components/admin/AdminInvoicesView";

export const metadata: Metadata = {
  title: "Invoice & Estimate Generator | Admin",
  robots: { index: false, follow: false },
};

export default function AdminInvoicesPage() {
  return <AdminInvoicesView />;
}
