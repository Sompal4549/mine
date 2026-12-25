import type { Metadata } from "next";
import AdminPartnersView from "@/components/admin/AdminPartnersView";

export const metadata: Metadata = {
  title: "Admin — Manage Partners | Shri Swami Jewellers",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPartnersPage() {
  return <AdminPartnersView />;
}
