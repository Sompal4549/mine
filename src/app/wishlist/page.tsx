"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import galleryData from "@/data/gallery.json";
import { useStore } from "@/components/store/StoreProvider";
import { calculatePriceBreakdown, formatINR, getProductPricingSpec } from "@/lib/pricing";

const byId = new Map(galleryData.items.map((i) => [i.id, i]));

export default function WishlistPage() {
  const { wishlist, rates, toggleWishlist, addToCart } = useStore();
  const items = wishlist.map((id) => byId.get(id)).filter((i): i is NonNullable<typeof i> => Boolean(i));

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-10 text-[#241B19] lg:py-14">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <div className="border-b border-[#e5d4ba] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">Shri Swami Jewellers</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#590f1e]">Saved Wishlist ({items.length})</h1>
        </div>

        {items.length === 0 ? (
          <div className="my-16 flex flex-col items-center rounded-2xl border border-[#e5d4ba] bg-white px-6 py-16 text-center">
            <Heart className="mb-4 h-14 w-14 text-[#c8ab7c]" strokeWidth={1.25} />
            <h2 className="font-serif text-2xl font-semibold text-[#590f1e]">No saved designs yet</h2>
            <p className="mt-2 max-w-md text-sm text-[#765548]">Tap the heart icon on any jewellery piece to save it here for easy comparison.</p>
            <Link
              href="/gallery"
              className="mt-6 inline-flex items-center gap-2 rounded bg-[#650D1B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4b0914]"
            >
              Browse Gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const spec = getProductPricingSpec(item);
              const price = calculatePriceBreakdown(spec, rates).total;
              return (
                <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#e5d4ba] bg-white">
                  <Link href={`/product/${item.id}`} className="relative block aspect-[4/3] bg-[#f6efe4]">
                    <Image src={item.image} alt={item.title} fill unoptimized className="object-contain p-2" />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-[#986530]">
                      {spec.purity} · ~{spec.netWeightGrams}g
                    </p>
                    <Link href={`/product/${item.id}`} className="mt-1 font-serif text-xl font-semibold text-[#590f1e] hover:underline">
                      {item.title}
                    </Link>
                    <p className="mt-2 text-lg font-bold text-[#241B19]">{formatINR(price)}</p>
                    <div className="mt-4 flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => addToCart(item.id, 1)}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded bg-[#650D1B] px-3 text-xs font-semibold text-white hover:bg-[#4b0914]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Move to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item.id)}
                        aria-label="Remove from wishlist"
                        className="inline-flex min-h-10 items-center justify-center rounded border border-[#decbb0] px-3 text-[#8c6c5d] hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
