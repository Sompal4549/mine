import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import galleryData from "@/data/gallery.json";
import ProductDetailClient, { type ShowcaseSlide } from "@/components/store/ProductDetailClient";
import { FALLBACK_RATES, calculatePriceBreakdown, formatINR, getProductPricingSpec } from "@/lib/pricing";
import { pageMetadata, SITE_URL, toAbsoluteUrl } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { getMergedCatalog } from "@/lib/ecommerce-store";

export const dynamic = "force-dynamic";

type ProductMedia = {
  modelImage?: string;
  standImage?: string;
  realImage?: string;
};

const categoryLabels = new Map(galleryData.categories.map((category) => [category.id, category.label]));

const CATEGORY_STORIES: Record<string, { story: string; occasion: string; care: string }> = {
  necklaces: {
    story: "Inspired by North Indian royal court heritage and Bhojpuri-Maithil bridal traditions, this necklace is finished by hand by third-generation karigars for balanced drape, radiant gold finish, and heirloom durability.",
    occasion: "Weddings, Receptions, Family Celebrations & Anniversaries",
    care: "Store flat in the provided velvet box away from moisture and perfume. Gently wipe with a soft dry chamois cloth after each wear.",
  },
  chokers: {
    story: "Crafted to sit gracefully along the collarbone, this choker blends delicate filigree latticework with traditional gold craftsmanship—pairing seamlessly with silk sarees and bridal lehengas.",
    occasion: "Bridal Wear, Festive Ceremonies & Cocktail Events",
    care: "Keep clasped in an airtight velvet pouch to protect fine filigree links and dangling drops from tangling.",
  },
  earrings: {
    story: "Balanced for comfortable long-hour wear, these handcrafted earrings showcase traditional Indian motifs, crisp diamond-cut detailing, and gentle movement that catches natural light.",
    occasion: "Bridal, Festive, Pujas & Special Gifting",
    care: "Avoid direct spray of hairspray or perfume. Clean lightly with a soft dry brush and store each earring separately.",
  },
  rings: {
    story: "Sculpted with precision detailing and comfortable inner band finishing, this ring moves effortlessly from everyday elegance to festive occasions.",
    occasion: "Daily Wear, Engagements, Gifting & Festive Celebrations",
    care: "Remove before heavy household work or chlorine exposure. Periodically polish with a soft jewellery cloth.",
  },
  mangalsutra: {
    story: "Blending timeless marital tradition with refined everyday comfort, this mangalsutra design honours family roots while complementing both ethnic and contemporary attire.",
    occasion: "Daily Wear, Weddings, Karwa Chauth & Anniversaries",
    care: "Store gently coiled without kinking the black-bead chain. Keep away from soaps and lotions.",
  },
  nosepins: {
    story: "Delicate yet unmistakable, this traditional nath/nose-pin motif preserves regional bridal artistry passed down through generations of Shri Swami Jewellers.",
    occasion: "Bridal, Traditional Rituals & Festive Gatherings",
    care: "Keep in a cushioned box so delicate bead drops and wire hoops hold their exact curve.",
  },
  pendants: {
    story: "Thoughtfully proportioned for everyday devotion and gifting, this pendant carries crisp engraving and a luminous gold finish designed to be worn close to the heart.",
    occasion: "Daily Wear, Festive Gifting, Pujas & Milestones",
    care: "Store separately from heavier chains to avoid fine surface scratches.",
  },
  silver: {
    story: "Forged in 92.5 pure sterling silver with crisp traditional engraving and comfort-fit finishing, crafted for lasting shine and meaningful gifting.",
    occasion: "Daily Wear, Gifting, Festivals & Family Milestones",
    care: "Keep in a zip-lock anti-tarnish pouch when not worn; wipe gently with a silver polishing cloth to restore shine.",
  },
};

const COMPLEMENTARY_CATEGORIES: Record<string, string[]> = {
  necklaces: ["earrings", "rings", "bridal-accessories", "pendants"],
  chokers: ["earrings", "nosepins", "rings", "bridal-accessories"],
  earrings: ["necklaces", "rings", "pendants", "chokers"],
  rings: ["earrings", "pendants", "mangalsutra", "necklaces"],
  mangalsutra: ["earrings", "rings", "pendants", "nosepins"],
  nosepins: ["chokers", "earrings", "bridal-accessories", "mangalsutra"],
  pendants: ["earrings", "rings", "mangalsutra", "silver"],
  silver: ["pendants", "rings", "earrings", "necklaces"],
};

export async function generateStaticParams() {
  const catalog = await getMergedCatalog(false);
  return catalog.items.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const catalog = await getMergedCatalog(false);
  const item = catalog.items.find((entry) => entry.id === id);
  if (!item) return { title: "Product Not Found" };

  const media = item as typeof item & ProductMedia;
  const spec = getProductPricingSpec(item);
  const price = calculatePriceBreakdown(spec, FALLBACK_RATES).total;
  const categoryLabel = categoryLabels.get(item.category) ?? "Jewellery";
  const heroImg = media.modelImage ?? media.standImage ?? item.image;

  return pageMetadata({
    title: `${item.title} (${spec.purity})`,
    description: `${item.description} Approx. net weight ${spec.netWeightGrams}g (${spec.purity}, SKU ${spec.sku}). Indicative price ${formatINR(price)} incl. 3% GST.`,
    path: `/product/${item.id}`,
    image: heroImg,
    imageAlt: `${item.title} - ${categoryLabel} by Shri Swami Jewellers`,
    keywords: [item.title, categoryLabel, `${spec.purity} gold jewellery`, "BIS hallmarked jewellery", "Shri Swami Jewellers"],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalog = await getMergedCatalog(false);
  const item = catalog.items.find((entry) => entry.id === id);
  if (!item) notFound();

  const media = item as typeof item & ProductMedia;
  const spec = getProductPricingSpec(item);
  const indicativePrice = calculatePriceBreakdown(spec, FALLBACK_RATES).total;
  const categoryLabel = categoryLabels.get(item.category) ?? "Jewellery";
  const storyMeta = CATEGORY_STORIES[item.category] ?? {
    story: "Handcrafted by Shri Swami Jewellers since 1966, bringing three generations of family honesty, regional artistry, and personal craftsmanship to every ornament.",
    occasion: "Festive, Bridal, Daily Wear & Gifting",
    care: "Store separately in a dry velvet box away from perfumes, sprays, and moisture.",
  };

  // Craft narrative tailored per piece
  const personalizedStory = `${item.title} (${spec.sku}) is finished in ${
    spec.metalType === "gold" ? `${spec.purity} hallmarked gold` : `${spec.purity} sterling silver`
  } at approximately ${spec.netWeightGrams}g net weight. ${storyMeta.story}`;

  // Build ordered showcase slides: Model/Premium hero -> Display Stand -> Original Real Photo
  const slides: ShowcaseSlide[] = [];
  const pushUnique = (key: string, label: string, src?: string) => {
    if (!src || slides.some((s) => s.src === src)) return;
    slides.push({ key, label, src, alt: `${item.title} - ${label}` });
  };
  pushUnique("model", "On Model", media.modelImage);
  pushUnique("stand", "Display Stand", media.standImage ?? item.image);
  pushUnique("real", "Real Photo", media.realImage);
  if (slides.length === 0) pushUnique("primary", "Showcase", item.image);

  const discussionUrl =
    "https://wa.me/918595355297?text=" +
    encodeURIComponent(`Hello Shri Swami Jewellers, I would like to discuss/order: ${item.title} (${spec.sku}, ${spec.purity})`);

  const related = catalog.items
    .filter((entry) => entry.id !== item.id && entry.category === item.category)
    .slice(0, 4);

  const pairCats = COMPLEMENTARY_CATEGORIES[item.category] ?? ["earrings", "rings", "pendants", "necklaces"];
  const completeTheLook = pairCats
    .map((cat) => catalog.items.find((entry) => entry.id !== item.id && entry.category === cat))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .slice(0, 4);

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Gallery", url: "/gallery" },
    { name: categoryLabel, url: `/gallery?cat=${item.category}` },
    { name: item.title, url: `/product/${item.id}` },
  ]);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    description: item.description,
    sku: spec.sku,
    image: slides.map((s) => toAbsoluteUrl(s.src)),
    brand: { "@type": "Brand", name: "Shri Swami Jewellers" },
    category: categoryLabel,
    material: spec.metalType === "gold" ? `${spec.purity} Gold` : "92.5 Sterling Silver",
    weight: {
      "@type": "QuantitativeValue",
      value: spec.netWeightGrams,
      unitCode: "GRM",
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${item.id}`,
      priceCurrency: "INR",
      price: indicativePrice,
      availability: "https://schema.org/InStock",
      seller: { "@type": "Organization", name: "Shri Swami Jewellers" },
    },
  };

  return (
    <main className="min-h-screen bg-[#fdfbf8] py-8 pb-24 text-[#544038] lg:py-12 lg:pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-[#826356]">
          <Link href="/" className="hover:text-[#590f1e]">Home</Link>
          <span>/</span>
          <Link href="/gallery" className="hover:text-[#590f1e]">Gallery</Link>
          <span>/</span>
          <Link href={`/gallery?cat=${item.category}`} className="hover:text-[#590f1e]">{categoryLabel}</Link>
          <span>/</span>
          <span className="text-[#590f1e]">{item.title}</span>
        </nav>

        <ProductDetailClient
          item={item}
          categoryLabel={categoryLabel}
          spec={spec}
          slides={slides}
          discussionUrl={discussionUrl}
          craftStory={personalizedStory}
          occasion={storyMeta.occasion}
          careNote={storyMeta.care}
        />

        {completeTheLook.length > 0 && (
          <section className="mt-14 border-t border-[#e5d4ba] pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">Style It With</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#590f1e]">Complete the Look</h2>
              </div>
              <Link href="/gallery" className="text-sm font-semibold text-[#590f1e] underline">
                Explore all →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {completeTheLook.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/product/${rel.id}`}
                  className="group overflow-hidden rounded-xl border border-[#e6d5bb] bg-white transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-[#f6efe4]">
                    <Image src={rel.image} alt={rel.title} fill unoptimized className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#986530]">
                      {categoryLabels.get(rel.category) ?? rel.category}
                    </p>
                    <p className="mt-0.5 line-clamp-2 font-serif text-sm font-semibold text-[#590f1e]">{rel.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-14 border-t border-[#e5d4ba] pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">You May Also Like</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#590f1e]">Related {categoryLabel}</h2>
              </div>
              <Link href={`/gallery?cat=${item.category}`} className="text-sm font-semibold text-[#590f1e] underline">
                View all →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/product/${rel.id}`}
                  className="group overflow-hidden rounded-xl border border-[#e6d5bb] bg-white transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-[#f6efe4]">
                    <Image src={rel.image} alt={rel.title} fill unoptimized className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <p className="line-clamp-2 p-3 font-serif text-sm font-semibold text-[#590f1e]">{rel.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
