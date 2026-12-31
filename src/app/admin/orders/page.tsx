import type { Metadata } from "next";
import AdminOrdersView from "@/components/admin/AdminOrdersView";

export const metadata: Metadata = {
  title: "Admin Orders",
  robots: { index: false, follow: false },
};

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}
