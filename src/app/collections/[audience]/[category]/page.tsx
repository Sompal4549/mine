import type { Metadata } from "next";
import GalleryView from "@/components/gallery/GalleryView";
import { pageMetadata } from "@/lib/seo";
import { getMergedCatalog } from "@/lib/ecommerce-store";

export const dynamic = "force-dynamic";

const AUDIENCE_LABELS: Record<string, string> = {
  women: "Women",
  men: "Men",
  girls: "Girls",
  children: "Children",
};

const CATEGORY_LABELS: Record<string, string> = {
  all: "Jewellery",
  bridal: "Bridal Jewellery",
  necklaces: "Necklace Sets",
  chokers: "Chokers",
  earrings: "Jhumkas & Earrings",
  bangles: "Bangles & Kadas",
  rings: "Rings",
  pendants: "Pendants & Lockets",
  mangalsutra: "Mangalsutra",
  "bridal-accessories": "Maang Tikka & Nath",
  nosepins: "Nose Pins",
  chains: "Gold Chains",
  kundan: "Kundan & Polki",
  temple: "Temple Jewellery",
  diamond: "Diamond Jewellery",
  gemstone: "Gemstone Jewellery",
  silver: "Silver & Payal",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ audience: string; category: string }>;
}): Promise<Metadata> {
  const { audience, category } = await params;
  const audienceLabel = AUDIENCE_LABELS[audience] ?? "Jewellery";
  const categoryLabel = CATEGORY_LABELS[category] ?? "Collection";

  return pageMetadata({
    title: `${categoryLabel} for ${audienceLabel}`,
    description: `Explore ${categoryLabel.toLowerCase()} for ${audienceLabel.toLowerCase()} at Shri Swami Jewellers. Custom sizing, traditional craftsmanship and transparent guidance.`,
    path: `/collections/${audience}/${category}`,
    imageAlt: `${categoryLabel} collection for ${audienceLabel}`,
    keywords: [categoryLabel, `${audienceLabel} jewellery`, "custom jewellery"],
  });
}

export default async function AudienceCollectionPage({
  params,
}: {
  params: Promise<{ audience: string; category: string }>;
}) {
  const { audience, category } = await params;
  const catalog = await getMergedCatalog(false);
  return <GalleryView key={`${audience}-${category}`} audience={audience} category={category} items={catalog.items} />;
}
