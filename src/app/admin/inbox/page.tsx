import type { Metadata } from "next";
import AdminInboxView from "@/components/admin/AdminInboxView";

export const metadata: Metadata = {
  title: "Admin Inbox",
  robots: { index: false, follow: false },
};

export default function AdminInboxPage() {
  return <AdminInboxView />;
}
