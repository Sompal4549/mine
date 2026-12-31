import type { Metadata } from "next";
import AdminProductsView from "@/components/admin/AdminProductsView";

export const metadata: Metadata = {
  title: "Admin Products",
  robots: { index: false, follow: false },
};

export default function AdminProductsPage() {
  return <AdminProductsView />;
}
