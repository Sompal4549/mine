import React from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getActivePartners } from "@/lib/partners";
import PartnersView from "@/components/partners/PartnersView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Our Partners & Associates",
  description:
    "Meet the BIS hallmarking centres, master karigar workshops, certified diamond labs, and bridal associates partnering with Shri Swami Jewellers.",
  path: "/partners",
  imageAlt: "Shri Swami Jewellers trusted partners and karigar associates",
  keywords: [
    "Shri Swami Jewellers partners",
    "BIS hallmarking associates",
    "goldsmith karigar guild",
    "certified diamond partners Delhi Bihar",
  ],
});

export default async function PartnersPage() {
  const partners = await getActivePartners();
  return <PartnersView partners={partners} />;
}
