import type { Metadata } from "next";
import AdminCmsView from "@/components/admin/AdminCmsView";

export const metadata: Metadata = {
  title: "CMS Console | Admin",
  robots: { index: false, follow: false },
};

export default function AdminCmsPage() {
  return <AdminCmsView />;
}
