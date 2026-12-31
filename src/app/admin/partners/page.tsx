import type { Metadata } from "next";
import AdminPartnersView from "@/components/admin/AdminPartnersView";

export const metadata: Metadata = {
  title: "Manage Partners | Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPartnersPage() {
  return <AdminPartnersView />;
}
