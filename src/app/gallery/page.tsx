import React from "react";
import GalleryView from "@/components/gallery/GalleryView";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Jewellery Gallery",
  description:
    "Explore our handcrafted gold jewellery gallery, bridal sets, jhumkas, antique kadas, and repair before & after comparisons.",
  path: "/gallery",
  imageAlt: "Shri Swami Jewellers gold jewellery gallery",
  keywords: [
    "gold jewellery gallery",
    "bridal set photos",
    "jewellery repair before after",
    "jewellery craftsmanship",
  ],
});

export default async function GalleryPage({ searchParams }: {
  searchParams: Promise<{ cat?: string | string[]; audience?: string | string[] }>;
}) {
  const { cat, audience } = await searchParams;
  const category = typeof cat === "string" ? cat : "all";
  const activeAudience = typeof audience === "string" ? audience : "";
  return <GalleryView key={`${activeAudience}-${category}`} category={category} audience={activeAudience} />;
}
