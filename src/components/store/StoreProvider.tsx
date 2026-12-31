"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, MessageCircle } from "lucide-react";
import galleryData from "@/data/gallery.json";
import {
  FALLBACK_RATES,
  parseMetalRatesResponse,
  getProductPricingSpec,
  calculatePriceBreakdown,
  calculateCartTotals,
  cartItemKey,
  formatINR,
  type LiveMetalRates,
} from "@/lib/pricing";
import type { CatalogItem } from "@/lib/ecommerce-store";

export interface CartItem {
  id: string;
  qty: number;
  size?: string;
}

interface StoreContextValue {
  rates: LiveMetalRates;
  cart: CartItem[];
  wishlist: string[];
  giftWrap: boolean;
  giftMessage: string;
  cartCount: number;
  wishlistCount: number;
  catalogItems: CatalogItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  setGiftWrap: (enabled: boolean) => void;
  setGiftMessage: (message: string) => void;
  addToCart: (id: string, qty?: number, size?: string) => void;
  removeFromCart: (id: string, size?: string) => void;
  updateQty: (id: string, qty: number, size?: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_KEY = "ssj_cart_v1";
const WISH_KEY = "ssj_wishlist_v1";
const GIFT_KEY = "ssj_gift_v1";

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [rates, setRates] = useState<LiveMetalRates>(FALLBACK_RATES);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(galleryData.items as CatalogItem[]);

  // Hydrate cart, wishlist & gift preferences from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedWish = localStorage.getItem(WISH_KEY);
      if (savedWish) {
        const parsed = JSON.parse(savedWish);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
      const savedGift = localStorage.getItem(GIFT_KEY);
      if (savedGift) {
        const parsed = JSON.parse(savedGift) as { giftWrap?: boolean; giftMessage?: string };
        setGiftWrap(Boolean(parsed?.giftWrap));
        setGiftMessage(typeof parsed?.giftMessage === "string" ? parsed.giftMessage.slice(0, 200) : "");
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  // Admin product changes become visible on the customer storefront without a rebuild.
  // The bundled catalog remains an instant fallback when the API is unavailable.
  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: CatalogItem[] } | null) => {
        if (active && Array.isArray(data?.items)) setCatalogItems(data.items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(GIFT_KEY, JSON.stringify({ giftWrap, giftMessage }));
    } catch {
      // ignore
    }
  }, [giftWrap, giftMessage, hydrated]);

  // Close drawer with Escape and prevent background scrolling while open
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  // Fetch live gold/silver rates once
  useEffect(() => {
    let active = true;
    fetch("/api/metal-rates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setRates(parseMetalRatesResponse(data));
      })
      .catch(() => {
        // fallback indicative rates remain active
      });
    return () => {
      active = false;
    };
  }, []);

  const addToCart = useCallback((id: string, qty = 1, size?: string) => {
    const cleanSize = size?.trim() || undefined;
    const key = cartItemKey(id, cleanSize);
    setCart((prev) => {
      const idx = prev.findIndex((c) => cartItemKey(c.id, c.size) === key);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: Math.min(20, copy[idx].qty + qty) };
        return copy;
      }
      return [...prev, { id, qty: Math.min(20, Math.max(1, qty)), ...(cleanSize ? { size: cleanSize } : {}) }];
    });
    setDrawerOpen(true);
  }, []);

  const removeFromCart = useCallback((id: string, size?: string) => {
    const key = cartItemKey(id, size);
    setCart((prev) => prev.filter((c) => cartItemKey(c.id, c.size) !== key));
  }, []);

  const updateQty = useCallback((id: string, qty: number, size?: string) => {
    const key = cartItemKey(id, size);
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => cartItemKey(c.id, c.size) !== key));
      return;
    }
    setCart((prev) => prev.map((c) => (cartItemKey(c.id, c.size) === key ? { ...c, qty: Math.min(20, qty) } : c)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setGiftWrap(false);
    setGiftMessage("");
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const isWishlisted = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  // Compute valid rows first so stale localStorage IDs never inflate Header badges
  const itemsById = new Map(catalogItems.map((item) => [item.id, item]));
  const cartRows = cart
    .map((entry) => {
      const item = itemsById.get(entry.id);
      if (!item) return null;
      const spec = getProductPricingSpec(item);
      const breakdown = calculatePriceBreakdown(spec, rates);
      return { entry, item, spec, breakdown };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  const cartCount = cartRows.reduce((acc, r) => acc + r.entry.qty, 0);
  const wishlistCount = wishlist.filter((id) => itemsById.has(id)).length;

  const { subtotal, gst, total } = calculateCartTotals(
    cartRows.map((r) => ({ breakdown: r.breakdown, qty: r.entry.qty })),
    "intra"
  );

  const waOrderText = cartRows.length
    ? `Hello Shri Swami Jewellers, I would like to order/enquire about my cart:\n${cartRows
        .map((r, i) => `${i + 1}. ${r.item.title} (${r.spec.purity}, ~${r.spec.netWeightGrams}g${r.entry.size ? `, Size ${r.entry.size}` : ""}) x${r.entry.qty} - Est. ${formatINR(r.breakdown.total * r.entry.qty)}`)
        .join("\n")}${giftWrap ? `\nGift Wrap: Yes${giftMessage.trim() ? ` (Card: "${giftMessage.trim()}")` : ""}` : ""}\nEstimated Total (incl. 3% GST): ${formatINR(total)}`
    : "Hello Shri Swami Jewellers, I would like to enquire about jewellery.";

  return (
    <StoreContext.Provider
      value={{
        rates,
        cart,
        wishlist,
        catalogItems,
        giftWrap,
        giftMessage,
        cartCount,
        wishlistCount,
        drawerOpen,
        setDrawerOpen,
        setGiftWrap,
        setGiftMessage,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}

      {/* Slide-Over Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)}>
          <aside
            role="dialog"
            aria-modal="true"
            className="flex h-full w-full max-w-md flex-col bg-[#fbf6ee] text-[#241B19] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-[#e5d4ba] bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#650D1B]" />
                <h2 className="font-serif text-xl font-semibold text-[#590f1e]">Your Cart ({cartCount})</h2>
              </div>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-2 text-[#650D1B] hover:bg-[#f6ede0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#e5d4ba] bg-[#fffaf0] px-5 py-2 text-[11px] font-medium text-[#795027]">
              {rates.isLive ? "Live IBJA Rate Applied" : "Indicative Gold/Silver Rate Applied"} · 22K: {formatINR(rates.gold22k)}/g · 18K: {formatINR(rates.gold18k)}/g · Silver 925: {formatINR(rates.silver925, true)}/g
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cartRows.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-3 h-12 w-12 text-[#c8ab7c]" strokeWidth={1.25} />
                  <p className="font-serif text-xl text-[#590f1e]">Your cart is empty</p>
                  <p className="mt-1 text-sm text-[#765548]">Explore our handcrafted gold and silver jewellery.</p>
                  <Link
                    href="/gallery"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-5 inline-flex items-center gap-2 rounded bg-[#650D1B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4b0914]"
                  >
                    Browse Gallery <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cartRows.map(({ entry, item, spec, breakdown }) => (
                    <li key={cartItemKey(entry.id, entry.size)} className="flex gap-3 rounded-xl border border-[#e6d5bb] bg-white p-3">
                      <Link
                        href={`/product/${item.id}`}
                        onClick={() => setDrawerOpen(false)}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f6efe4]"
                      >
                        <Image src={item.image} alt={item.title} fill unoptimized className="object-contain p-1" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${item.id}`}
                          onClick={() => setDrawerOpen(false)}
                          className="line-clamp-2 font-serif text-sm font-semibold text-[#590f1e] hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-[#7a5b4e]">
                          {spec.purity} · ~{spec.netWeightGrams}g{entry.size ? ` · Size ${entry.size}` : ""}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded border border-[#decbb0]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQty(entry.id, entry.qty - 1, entry.size)}
                              className="px-2 py-1 text-[#650D1B] hover:bg-[#f6ede0]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-semibold">{entry.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQty(entry.id, entry.qty + 1, entry.size)}
                              className="px-2 py-1 text-[#650D1B] hover:bg-[#f6ede0]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#590f1e]">
                              {formatINR(breakdown.subtotal * entry.qty)}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => removeFromCart(entry.id, entry.size)}
                              className="p-1 text-[#9a7b6d] hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cartRows.length > 0 && (
              <div className="border-t border-[#e5d4ba] bg-white px-5 py-4 space-y-3">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-[#6e5245]">
                    <span>Subtotal (Metal + Making)</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6e5245]">
                    <span>GST (3% — CGST 1.5% + SGST 1.5%)</span>
                    <span>{formatINR(gst)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#efe2cd] pt-2 text-base font-bold text-[#590f1e]">
                    <span>Estimated Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex min-h-11 items-center justify-center rounded border border-[#650D1B] px-3 text-sm font-semibold text-[#650D1B] hover:bg-[#fbf5ea]"
                  >
                    View Full Cart
                  </Link>
                  <a
                    href={`https://wa.me/918595355297?text=${encodeURIComponent(waOrderText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded bg-[#650D1B] px-3 text-sm font-semibold text-white hover:bg-[#4b0914]"
                  >
                    <MessageCircle className="h-4 w-4" /> Order Enquiry
                  </a>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </StoreContext.Provider>
  );
}
