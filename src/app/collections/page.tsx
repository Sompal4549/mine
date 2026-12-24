import React from "react";
import type { Metadata } from "next";
import collectionsData from "@/data/collections.json";
import { pageMetadata } from "@/lib/seo";
import CollectionsView from "@/components/collections/CollectionsView";

export const metadata: Metadata = pageMetadata({
  title: "Curated Jewellery Collections",
  description:
    "Explore curated collections: Heritage Bridal, Rare & Regional Traditions, Hand-forged Kadas, and Bespoke Gemstone Rings.",
  path: "/collections",
  imageAlt: "Curated heritage bridal and traditional gold jewellery collections",
  keywords: [
    "heritage bridal jewellery",
    "traditional gold collections",
    "antique kadas",
    "gemstone rings Delhi",
  ],
});

export default function CollectionsPage() {
  return (
    <CollectionsView
      hero={collectionsData.hero}
      collections={collectionsData.collections}
    />
  );
}
