"use client";

import React, { useEffect, useMemo, useState } from "react";
import EditorialHero from "@/components/common/EditorialHero";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Play, Image as ImageIcon, PlayCircle, MessageCircle, Search, Heart, ShoppingBag, SlidersHorizontal } from "lucide-react";
import galleryData from "@/data/gallery.json";
import VideoModal from "@/components/common/VideoModal";
import SectionHeading from "@/components/common/SectionHeading";
import { useStore } from "@/components/store/StoreProvider";
import { calculatePriceBreakdown, formatINR, getProductPricingSpec } from "@/lib/pricing";
import type { CatalogItem } from "@/lib/ecommerce-store";

interface GalleryVideo {
  id: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  duration: string;
  videoUrl: string;
}

const videos = (galleryData.featuredVideos.videos as GalleryVideo[]).filter(
  (video, index, list) => video.videoUrl?.trim() && list.findIndex((v) => v.videoUrl === video.videoUrl) === index
);

const categoryAliases = new Map([
  ["bridal-jewellery", "bridal"],
  ["traditional-jewellery", "traditional"],
  ["rare-regional-designs", "traditional"],
  ["gold-necklaces", "necklaces"],
  ["jhumkas-earrings", "earrings"],
  ["bangles-ornaments", "bangles"],
  ["lightweight-silver-daily", "lightweight"],
  ["pendant-lockets", "pendants"],
  ["mangalsutra-collection", "mangalsutra"],
  ["bridal-accessories-collection", "bridal-accessories"],
  ["kundan-polki", "kundan"],
  ["temple-jewellery", "temple"],
  ["diamond-gemstone", "diamond"],
  ["mens-jewellery", "mens"],
  ["kids-jewellery", "kids"],
]);
const categories = [...galleryData.categories, { id: "traditional", label: "Traditional" }];

const CATEGORY_HERO_IMAGES: Record<string, string> = {
  bridal: "/images/gallery/real-916-medallion-campaign.jpg",
  necklaces: "/images/gallery/real-kanthi-meenakari.jpg",
  chokers: "/images/gallery/real-gold-choker.jpg",
  earrings: "/images/gallery/real-earrings-3tier-jhumka.jpg",
  bangles: "/images/gallery/real-silver-kada-campaign.jpg",
  rings: "/images/gallery/real-ring-filigree-beaded.jpg",
  pendants: "/images/gallery/real-gold-pendant.jpg",
  mangalsutra: "/images/gallery/real-mangalsutra-campaign.jpg",
  "bridal-accessories": "/images/gallery/real-tikka-crescent-star.jpg",
  nosepins: "/images/gallery/real-nath-peacock.jpg",
  chains: "/images/gallery/real-rani-haar.jpg",
  kundan: "/images/gallery/real-choker-meenakari.jpg",
  temple: "/images/gallery/real-pendant-durga-campaign.jpg",
  diamond: "/images/gallery/real-gold-ring.jpg",
  gemstone: "/images/gallery/real-kanthi-meenakari.jpg",
  silver: "/images/gallery/real-silver-payal-campaign.jpg",
  mens: "/images/gallery/real-mens-om-ring.jpg",
  kids: "/images/gallery/real-ring-daisy.jpg",
};

const AUDIENCE_HERO_IMAGES: Record<string, string> = {
  women: "/images/gallery/real-kanthi-meenakari.jpg",
  men: "/images/gallery/real-mens-om-ring.jpg",
  girls: "/images/gallery/real-gold-earrings.jpg",
  children: "/images/gallery/real-ring-daisy.jpg",
};

const PAGE_SIZE = 24;

type PurityFilter = "all" | "22K" | "18K" | "92.5 Silver";
type PriceBand = "all" | "under-15k" | "15k-30k" | "30k-75k" | "over-75k";
type OccasionFilter = "all" | "bridal" | "traditional" | "lightweight" | "gifting" | "temple";
type SortBy = "featured" | "price-asc" | "price-desc" | "name-asc";

const PRICE_CHIPS: Array<{ id: PriceBand; label: string }> = [
  { id: "all", label: "All Budgets" },
  { id: "under-15k", label: "Under ₹15k" },
  { id: "15k-30k", label: "₹15k – ₹30k" },
  { id: "30k-75k", label: "₹30k – ₹75k" },
  { id: "over-75k", label: "₹75k+" },
];

const OCCASION_CHIPS: Array<{ id: OccasionFilter; label: string }> = [
  { id: "all", label: "All Occasions" },
  { id: "bridal", label: "Bridal" },
  { id: "traditional", label: "Festive & Regional" },
  { id: "lightweight", label: "Daily & Lightweight" },
  { id: "gifting", label: "Gifting & Silver" },
  { id: "temple", label: "Temple Heritage" },
];

function validPurity(v: string): PurityFilter {
  return v === "22K" || v === "18K" || v === "92.5 Silver" ? v : "all";
}
function validPrice(v: string): PriceBand {
  return v === "under-15k" || v === "15k-30k" || v === "30k-75k" || v === "over-75k" ? v : "all";
}
function validOccasion(v: string): OccasionFilter {
  return v === "bridal" || v === "traditional" || v === "lightweight" || v === "gifting" || v === "temple" ? v : "all";
}
function validSort(v: string): SortBy {
  return v === "price-asc" || v === "price-desc" || v === "name-asc" ? v : "featured";
}

export default function GalleryView({
  category = "all",
  audience = "",
  initialQuery = "",
  initialPurity = "all",
  initialPrice = "all",
  initialOccasion = "all",
  initialSort = "featured",
  items,
}: {
  category?: string;
  audience?: string;
  initialQuery?: string;
  initialPurity?: string;
  initialPrice?: string;
  initialOccasion?: string;
  initialSort?: string;
  items?: CatalogItem[];
}) {
  const initial = categoryAliases.get(category) ?? category;
  const activeAudience = ["women", "men", "girls", "children"].includes(audience) ? audience : "";
  const [activeMediaTab, setActiveMediaTab] = useState<"images" | "videos">("images");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [purityFilter, setPurityFilter] = useState<PurityFilter>(validPurity(initialPurity));
  const [priceBand, setPriceBand] = useState<PriceBand>(validPrice(initialPrice));
  const [occasionFilter, setOccasionFilter] = useState<OccasionFilter>(validOccasion(initialOccasion));
  const [sortBy, setSortBy] = useState<SortBy>(validSort(initialSort));
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const router = useRouter();
  const pathname = usePathname();
  const { rates, addToCart, toggleWishlist, isWishlisted } = useStore();

  // Sync non-category filters to URL query params so reload/share preserves state
  useEffect(() => {
    const params = new URLSearchParams();
    if (!activeAudience && initial && initial !== "all") params.set("cat", initial);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (purityFilter !== "all") params.set("purity", purityFilter);
    if (priceBand !== "all") params.set("price", priceBand);
    if (occasionFilter !== "all") params.set("occasion", occasionFilter);
    if (sortBy !== "featured") params.set("sort", sortBy);
    const qs = params.toString();
    const target = qs ? `${pathname}?${qs}` : pathname;
    if (typeof window !== "undefined" && `${window.location.pathname}${window.location.search}` !== target) {
      window.history.replaceState(null, "", target);
    }
    setVisibleCount(PAGE_SIZE);
  }, [activeAudience, initial, pathname, searchQuery, purityFilter, priceBand, occasionFilter, sortBy]);

  const activeCategory = categories.some((c) => c.id === initial) ? initial : "all";
  const activeCategoryLabel = categories.find((c) => c.id === activeCategory)?.label ?? "Jewellery";
  const audienceLabel = activeAudience ? activeAudience.charAt(0).toUpperCase() + activeAudience.slice(1) : "";
  const heroImage =
    activeAudience === "men" || activeAudience === "girls" || activeAudience === "children"
      ? AUDIENCE_HERO_IMAGES[activeAudience]
      : CATEGORY_HERO_IMAGES[activeCategory] ?? AUDIENCE_HERO_IMAGES[activeAudience] ?? "/images/gallery/real-rani-haar.jpg";
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<GalleryVideo | null>(null);

  const enrichedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (items ?? (galleryData.items as CatalogItem[]))
      .filter((item) => {
        const tags = item.tags ?? [];
        const isAudienceMatch =
          !activeAudience ||
          (activeAudience === "men"
            ? tags.includes("mens")
            : activeAudience === "girls"
              ? tags.includes("girls")
              : activeAudience === "children"
                ? tags.includes("children") || tags.includes("kids")
                : tags.includes("women") || !tags.some((tag) => ["mens", "girls", "children", "kids"].includes(tag)));
        if (!isAudienceMatch) return false;
        if (activeCategory === "all") {
          // pass
        } else if (activeCategory === "traditional") {
          if (!["bridal", "bangles", "earrings", "necklaces"].includes(item.category)) return false;
        } else if (!tags.includes(activeCategory) && item.category !== activeCategory) {
          return false;
        }
        if (occasionFilter !== "all") {
          if (occasionFilter === "gifting") {
            if (!tags.includes("silver") && !tags.includes("lightweight") && !["pendants", "silver", "rings"].includes(item.category)) return false;
          } else if (!tags.includes(occasionFilter) && item.category !== occasionFilter) {
            return false;
          }
        }
        if (q) {
          const hay = `${item.title} ${item.description} ${item.category} ${tags.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((item) => {
        const spec = getProductPricingSpec(item);
        const price = calculatePriceBreakdown(spec, rates);
        return { item, spec, price };
      })
      .filter(({ spec }) => purityFilter === "all" || spec.purity === purityFilter)
      .filter(({ price }) => {
        if (priceBand === "under-15k") return price.total < 15000;
        if (priceBand === "15k-30k") return price.total >= 15000 && price.total <= 30000;
        if (priceBand === "30k-75k") return price.total > 30000 && price.total <= 75000;
        if (priceBand === "over-75k") return price.total > 75000;
        return true;
      });

    if (sortBy === "price-asc") list.sort((a, b) => a.price.total - b.price.total);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price.total - a.price.total);
    else if (sortBy === "name-asc") list.sort((a, b) => a.item.title.localeCompare(b.item.title));
    return list;
  }, [activeAudience, activeCategory, searchQuery, purityFilter, priceBand, occasionFilter, sortBy, rates, items]);

  const displayedItems = enrichedItems.slice(0, visibleCount);
  const remainingCount = Math.max(0, enrichedItems.length - displayedItems.length);

  const changeCategory = (id: string) => {
    if (activeAudience) {
      router.push(`/collections/${activeAudience}/${id}`, { scroll: false });
      return;
    }
    router.push(id === "all" ? "/gallery" : "/gallery?cat=" + id, { scroll: false });
  };

  const handleOpenVideo = (video: GalleryVideo) => {
    setSelectedVideo(video);
    setVideoModalOpen(true);
  };

  return (
    <div className="w-full text-[#544038] bg-[#fdfbf8]">
      <EditorialHero
        image={heroImage}
        eyebrow={activeAudience ? `${audienceLabel.toUpperCase()} COLLECTION` : galleryData.hero.sectionSubtitle}
        title={activeAudience ? `${activeCategoryLabel} for ${audienceLabel}` : galleryData.hero.title}
        description={
          activeAudience
            ? `Explore our ${activeCategoryLabel.toLowerCase()} designs for ${audienceLabel.toLowerCase()}, with live gold/silver rate pricing, BIS hallmarking, and custom sizing from Shri Swami Jewellers.`
            : "Explore handcrafted gold, silver, bridal, and daily-wear jewellery with live metal-rate pricing. Click any design to inspect full details, on-model & real photos, and transparent price breakdown."
        }
      />

      {/* Live Rate Ticker Strip (CaratLane / BlueStone style) */}
      <div className="border-b border-[#e8d9c0] bg-[#fbf5ea] px-4 py-2.5 text-center text-xs font-medium text-[#6e461f]">
        <span className="font-semibold text-[#590f1e]">
          {rates.isLive ? "LIVE IBJA RATE" : "INDICATIVE RATE"}:
        </span>{" "}
        24K {formatINR(rates.gold24k)}/g · 22K {formatINR(rates.gold22k)}/g · 18K {formatINR(rates.gold18k)}/g · Silver 925 {formatINR(rates.silver925, true)}/g{" "}
        <Link href="/live-metal-rates" className="ml-2 underline hover:text-[#590f1e]">View rate chart</Link>
      </div>

      {/* MAIN GALLERY BODY */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14 py-6 space-y-6">
        {videos.length > 0 && (
          <div className="flex justify-center gap-3 pb-2">
            <button
              onClick={() => setActiveMediaTab("images")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-semibold transition-all ${
                activeMediaTab === "images" ? "bg-[#650D1B] text-white" : "bg-[#fbf6ee] text-[#650D1B]"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Designs ({enrichedItems.length})</span>
            </button>
            <button
              onClick={() => setActiveMediaTab("videos")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-semibold transition-all ${
                activeMediaTab === "videos" ? "bg-[#650D1B] text-white" : "bg-[#fbf6ee] text-[#650D1B]"
              }`}
            >
              <PlayCircle className="w-4 h-4" />
              <span>Workshop Videos ({videos.length})</span>
            </button>
          </div>
        )}

        {activeMediaTab === "images" && (
          <section id="designs" aria-label="Jewellery designs" className="space-y-6 pb-16">
            {/* Search & Filter Toolbar (CaratLane / BlueStone / Giva UX) */}
            <div className="rounded-xl border border-[#e6d5bb] bg-white p-4 shadow-sm">
              <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
                <label className="relative block">
                  <span className="sr-only">Search jewellery</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#986530]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search necklaces, rings, jhumkas, nath, mangalsutra..."
                    className="h-11 w-full rounded-md border border-[#d8c19c] bg-[#fdfbf8] pl-9 pr-3 text-sm text-[#241B19] placeholder:text-[#9a7b6d] focus:border-[#650D1B] focus:outline-none"
                  />
                </label>

                <label className="flex items-center gap-2 rounded-md border border-[#d8c19c] bg-[#fdfbf8] px-3 text-sm">
                  <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#986530]" />
                  <span className="sr-only">Category</span>
                  <select
                    value={activeCategory}
                    onChange={(e) => changeCategory(e.target.value)}
                    className="h-11 w-full bg-transparent text-sm text-[#590f1e] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="sr-only">Purity</span>
                  <select
                    value={purityFilter}
                    onChange={(e) => setPurityFilter(e.target.value as typeof purityFilter)}
                    className="h-11 w-full rounded-md border border-[#d8c19c] bg-[#fdfbf8] px-3 text-sm text-[#590f1e] focus:border-[#650D1B] focus:outline-none"
                  >
                    <option value="all">All Purities</option>
                    <option value="22K">22K Gold (916)</option>
                    <option value="18K">18K Gold (750)</option>
                    <option value="92.5 Silver">92.5 Pure Silver</option>
                  </select>
                </label>

                <label className="block">
                  <span className="sr-only">Sort by</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="h-11 w-full rounded-md border border-[#d8c19c] bg-[#fdfbf8] px-3 text-sm text-[#590f1e] focus:border-[#650D1B] focus:outline-none"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Name: A to Z</option>
                  </select>
                </label>
              </div>

              {/* Budget & Occasion Chips (Giva / CaratLane / BlueStone UX) */}
              <div className="mt-3 space-y-2.5 border-t border-[#f2e8d7] pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-[.12em] text-[#826356]">Budget:</span>
                  {PRICE_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setPriceBand(chip.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        priceBand === chip.id
                          ? "bg-[#650D1B] text-white"
                          : "border border-[#e2d0b4] bg-[#fbf6ee] text-[#590f1e] hover:border-[#986530]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-[.12em] text-[#826356]">Occasion:</span>
                  {OCCASION_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setOccasionFilter(chip.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        occasionFilter === chip.id
                          ? "bg-[#986530] text-white"
                          : "border border-[#e2d0b4] bg-white text-[#590f1e] hover:border-[#986530]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#765548]">
                <p>
                  Showing <strong className="text-[#590f1e]">{displayedItems.length}</strong> of{" "}
                  <strong className="text-[#590f1e]">{enrichedItems.length}</strong> handcrafted designs
                </p>
                {(searchQuery || purityFilter !== "all" || priceBand !== "all" || occasionFilter !== "all" || activeCategory !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setPurityFilter("all");
                      setPriceBand("all");
                      setOccasionFilter("all");
                      setSortBy("featured");
                      if (activeCategory !== "all") changeCategory("all");
                    }}
                    className="font-semibold text-[#650D1B] underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {enrichedItems.length === 0 ? (
              <div className="rounded-xl border border-[#e6d5bb] bg-white px-6 py-16 text-center">
                <p className="font-serif text-2xl font-semibold text-[#590f1e]">No matching designs found</p>
                <p className="mt-2 text-sm text-[#765548]">Try clearing your search term or switching purity, budget, or occasion filters.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                  {displayedItems.map(({ item, spec, price }) => {
                    const wish = isWishlisted(item.id);
                    return (
                      <article
                        key={item.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-[#eadbc5] bg-white shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="relative">
                          <Link href={`/product/${item.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#f6efe4]">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              unoptimized
                              className="object-contain p-1.5 motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
                            />
                          </Link>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item.id)}
                          aria-label={wish ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                          aria-pressed={wish}
                          className={`absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition-colors ${
                            wish ? "bg-[#fef3f2] text-[#b42318]" : "bg-white/90 text-[#590f1e] hover:bg-white"
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${wish ? "fill-current" : ""}`} />
                        </button>
                        <span className="absolute left-2 top-2 rounded bg-[#590f1e]/90 px-2 py-0.5 text-[10px] font-semibold text-[#f7dca8]">
                          {spec.purity}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-3.5">
                        <Link href={`/product/${item.id}`} className="line-clamp-2 font-serif text-base font-semibold leading-snug text-[#590f1e] hover:underline sm:text-lg">
                          {item.title}
                        </Link>
                        <p className="mt-1 text-[11px] text-[#826356]">~{spec.netWeightGrams}g net · {spec.sku}</p>
                        <p className="mt-2 text-base font-bold text-[#241B19] sm:text-lg">
                          {formatINR(price.total)}
                          <span className="ml-1 text-[10px] font-normal text-[#826356]">incl. GST</span>
                        </p>

                        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                          <button
                            type="button"
                            onClick={() => addToCart(item.id, 1)}
                            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded bg-[#650D1B] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4b0914]"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                          </button>
                          <a
                            href={"https://wa.me/918595355297?text=" + encodeURIComponent("Hello, I would like to discuss this style: " + item.title)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Discuss ${item.title} on WhatsApp`}
                            className="inline-flex min-h-9 items-center justify-center rounded border border-[#decbb0] px-2.5 text-[#590f1e] hover:bg-[#fbf5ea]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                        </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {remainingCount > 0 && (
                  <div className="pt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-[#650D1B] bg-white px-8 text-sm font-semibold text-[#650D1B] transition-colors hover:bg-[#650D1B] hover:text-white"
                    >
                      Load More Designs ({remainingCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {activeMediaTab === "videos" && videos.length > 0 && (
          <section className="space-y-8 pb-16">
            <SectionHeading
              subtitle="WORKSHOP & CRAFT"
              title="Artisans at Work"
              description="Watch behind-the-scenes glimpses of design, handcrafting, soldering, and restoration."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <button
                  key={video.id}
                  onClick={() => handleOpenVideo(video)}
                  className="group text-left bg-white rounded-2xl overflow-hidden border border-[#C6A15B]/25 shadow-sm hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#2A0D12]">
                    <Image src={video.thumbnail} alt={video.title} fill unoptimized className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-[#C6A15B] text-[#2A0D12] flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif text-lg font-bold text-[#650D1B]">{video.title}</h3>
                    <p className="text-xs text-[#65564E] mt-1">{video.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {videoModalOpen && selectedVideo && (
        <VideoModal
          isOpen={videoModalOpen}
          onClose={() => setVideoModalOpen(false)}
          video={selectedVideo}
        />
      )}
    </div>
  );
}
