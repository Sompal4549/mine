import type { Metadata } from "next";
import AdminOverviewView from "@/components/admin/AdminOverviewView";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminIndexPage() {
  return <AdminOverviewView />;
}
