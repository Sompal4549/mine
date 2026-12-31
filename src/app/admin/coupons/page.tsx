import type { Metadata } from "next";
import AdminCouponsView from "@/components/admin/AdminCouponsView";

export const metadata: Metadata = {
  title: "Admin Coupons",
  robots: { index: false, follow: false },
};

export default function AdminCouponsPage() {
  return <AdminCouponsView />;
}
