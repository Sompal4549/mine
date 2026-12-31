import React from "react";
import GalleryView from "@/components/gallery/GalleryView";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getMergedCatalog } from "@/lib/ecommerce-store";

export const dynamic = "force-dynamic";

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
  searchParams: Promise<{
    cat?: string | string[];
    audience?: string | string[];
    q?: string | string[];
    purity?: string | string[];
    price?: string | string[];
    occasion?: string | string[];
    sort?: string | string[];
  }>;
}) {
  const sp = await searchParams;
  const pick = (v?: string | string[], fallback = "") => (typeof v === "string" ? v : fallback);
  const category = pick(sp.cat, "all");
  const activeAudience = pick(sp.audience);
  const catalog = await getMergedCatalog(false);
  return (
    <GalleryView
      key={`${activeAudience}-${category}`}
      category={category}
      audience={activeAudience}
      initialQuery={pick(sp.q)}
      initialPurity={pick(sp.purity, "all")}
      initialPrice={pick(sp.price, "all")}
      initialOccasion={pick(sp.occasion, "all")}
      initialSort={pick(sp.sort, "featured")}
      items={catalog.items}
    />
  );
}
