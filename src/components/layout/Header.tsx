"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ArrowRight, Menu, X, Phone, MessageCircle, Heart, ShoppingBag, Search, User } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { BrandLogo } from "@/components/common/Ornaments";
import galleryData from "@/data/gallery.json";
import fallbackNavData from "@/data/navigation.json";
import fallbackSiteData from "@/data/site.json";
import EnquiryModal from "@/components/common/EnquiryModal";

const COLLECTION_AUDIENCES = [
  {
    id: "women",
    label: "Women",
    description: "Bridal, festive & daily wear",
    categories: [
      ["All Women's Jewellery", "all"],
      ["Bridal Sets", "bridal"],
      ["Necklace Sets", "necklaces"],
      ["Chokers", "chokers"],
      ["Jhumkas & Earrings", "earrings"],
      ["Bangles & Kadas", "bangles"],
      ["Rings", "rings"],
      ["Pendants & Lockets", "pendants"],
      ["Mangalsutra", "mangalsutra"],
      ["Maang Tikka & Nath", "bridal-accessories"],
      ["Nose Pins", "nosepins"],
      ["Chains", "chains"],
      ["Kundan & Polki", "kundan"],
      ["Temple Jewellery", "temple"],
      ["Diamond & Gemstone", "diamond"],
      ["Silver & Payal", "silver"],
    ],
  },
  {
    id: "men",
    label: "Men",
    description: "Strong, classic & personal",
    categories: [
      ["All Men's Jewellery", "all"],
      ["Rings & Bands", "rings"],
      ["Gold Chains", "chains"],
      ["Kadas & Bracelets", "bangles"],
      ["Pendants & Lockets", "pendants"],
      ["Necklaces", "necklaces"],
      ["Silver Jewellery", "silver"],
      ["Gemstone Jewellery", "gemstone"],
    ],
  },
  {
    id: "girls",
    label: "Girls",
    description: "Delicate, playful & gifting",
    categories: [
      ["All Girls' Jewellery", "all"],
      ["Earrings & Studs", "earrings"],
      ["Rings", "rings"],
      ["Pendants & Lockets", "pendants"],
      ["Bracelets & Bangles", "bangles"],
      ["Nose Pins", "nosepins"],
      ["Silver Gifts", "silver"],
    ],
  },
  {
    id: "children",
    label: "Children",
    description: "Comfort-first little heirlooms",
    categories: [
      ["All Children's Jewellery", "all"],
      ["Baby Bangles & Bracelets", "bangles"],
      ["Kids' Earrings", "earrings"],
      ["Kids' Rings", "rings"],
      ["Pendants & Lockets", "pendants"],
      ["Silver Payal & Gifts", "silver"],
    ],
  },
] as const;

function collectionHref(audience: string, category: string) {
  return `/collections/${audience}/${category}`;
}

function hasCollectionItems(audience: string, category: string): boolean {
  return galleryData.items.some((item) => {
    const tags = item.tags ?? [];
    const audMatch =
      audience === "men"
        ? tags.includes("mens")
        : audience === "girls"
          ? tags.includes("girls")
          : audience === "children"
            ? tags.includes("children") || tags.includes("kids")
            : tags.includes("women") || !tags.some((t) => ["mens", "girls", "children", "kids"].includes(t));
    if (!audMatch) return false;
    return category === "all" || tags.includes(category) || item.category === category;
  });
}

const ACTIVE_COLLECTION_AUDIENCES = COLLECTION_AUDIENCES.map((audience) => ({
  ...audience,
  categories: audience.categories.filter(([, category]) => category === "all" || hasCollectionItems(audience.id, category)),
})).filter((audience) => hasCollectionItems(audience.id, "all"));

type HeaderProps = {
  navigation?: typeof fallbackNavData;
  site?: typeof fallbackSiteData;
};

export default function Header({ navigation = fallbackNavData, site = fallbackSiteData }: HeaderProps) {
  const navData = navigation;
  const siteData = site;
  const pathname = usePathname();
  const router = useRouter();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const { cartCount, wishlistCount, setDrawerOpen } = useStore();

  const submitHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerSearch.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(q ? `/gallery?q=${encodeURIComponent(q)}` : "/gallery");
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const drawer = React.useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const dialog = drawer.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setMobileMenuOpen(false);
    desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      document.body.style.overflow = overflow;
      dialog?.close();
    };
  }, [mobileMenuOpen]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  // A parent nav item is active when its own route or any child route matches.
  const isParentActive = (item: { href: string; children?: { href: string }[] }) => {
    if (isActive(item.href)) return true;
    return item.children?.some((child) => isActive(child.href)) ?? false;
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-[#fffdf9] transition-all duration-300 border-b border-[#e5d5bc] ${
          isScrolled ? "shadow-sm py-2" : "py-2.5 sm:py-3.5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14 flex items-center justify-between">
          {/* Brand Logo */}
          <BrandLogo />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-8">
            {navData.mainNav.map((item) => {
              if (item.label === "Collections" || item.children) {
                const parentActive = isParentActive(item);
                const isOpen = openDropdown === item.label;
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onFocus={() => setOpenDropdown(item.label)}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.currentTarget.querySelector("a")?.focus();
                        setOpenDropdown(null);
                      }
                    }}
                    onMouseEnter={() => setOpenDropdown(item.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <Link
                      href={item.href}
                      aria-expanded={isOpen}
                      className={`inline-flex items-center gap-1 text-[14px] font-medium transition-colors py-2 ${
                        parentActive
                          ? "text-[#650D1B] font-semibold shadow-[inset_0_-2px_#bc914a]"
                          : "text-[#241B19] hover:text-[#650D1B]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#650D1B]" : "text-[#65564E]"
                        }`}
                      />
                    </Link>

                    {/* Collections mega menu / regular dropdown */}
                    {isOpen && (
                      item.label === "Collections" ? (
                        <div className="absolute top-full left-1/2 z-50 w-[min(94vw,980px)] -translate-x-1/2 border border-[#C18A32]/40 bg-[#ffffff] p-5 shadow-xl">
                          <div className="mb-4 flex items-center justify-between border-b border-[#eadbc5] pb-3">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#986530]">Shop by audience</p>
                              <p className="mt-1 font-serif text-xl font-semibold text-[#650D1B]">Find jewellery made for you</p>
                            </div>
                            <Link href="/collections" className="text-xs font-semibold text-[#650D1B] hover:underline">View all collections →</Link>
                          </div>
                          <div className="grid grid-cols-4 gap-5">
                            {ACTIVE_COLLECTION_AUDIENCES.map((audience) => (
                              <div key={audience.id}>
                                <Link href={collectionHref(audience.id, "all")} className="block border-b border-[#eadbc5] pb-2 text-[#650D1B] hover:text-[#986530]">
                                  <p className="font-serif text-lg font-semibold">{audience.label}</p>
                                  <p className="mt-0.5 text-[10px] text-[#765548]">{audience.description}</p>
                                </Link>
                                <div className="mt-2 space-y-0.5">
                                  {audience.categories.slice(1).map(([label, category]) => (
                                    <Link key={category} href={collectionHref(audience.id, category)} className="block py-1 text-[11px] text-[#544038] hover:text-[#650D1B] hover:underline">
                                      {label}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="absolute top-full left-0 z-50 w-72 rounded-sm border border-[#C18A32]/40 bg-[#ffffff] p-2 shadow-xl">
                          <div className="py-1">
                            {item.children?.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                className={`block rounded-lg px-3 py-2 transition-colors group ${
                                  pathname === child.href || pathname === child.href + "/"
                                    ? "bg-[#650D1B] text-[#ffffff]"
                                    : "text-[#241B19] hover:bg-[#f4f4f5]"
                                }`}
                              >
                                <div className={`text-[13px] font-semibold ${pathname === child.href || pathname === child.href + "/" ? "text-[#ffffff]" : "text-[#650D1B] group-hover:text-[#4A101B]"}`}>
                                  {child.label}
                                </div>
                                {child.description && <p className={`mt-0.5 line-clamp-1 text-[11px] ${pathname === child.href || pathname === child.href + "/" ? "text-[#ffffff]/80" : "text-[#65564E]"}`}>{child.description}</p>}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                );
              }

              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-[14px] transition-colors py-2 ${
                    active
                      ? "text-[#650D1B] font-semibold shadow-[inset_0_-2px_#bc914a]"
                      : "text-[#241B19] font-medium hover:text-[#650D1B]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions: Search, Wishlist, Cart, Enquire */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search jewellery"
              aria-expanded={searchOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#e6d5bb] text-[#650D1B] transition-colors hover:bg-[#fbf5ea]"
            >
              <Search className="w-4 h-4" />
            </button>
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#e6d5bb] text-[#650D1B] transition-colors hover:bg-[#fbf5ea]"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C18A32] px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Cart (${cartCount})`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#e6d5bb] text-[#650D1B] transition-colors hover:bg-[#fbf5ea]"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#650D1B] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <Link
              href="/auth/mobile-signin"
              aria-label="Sign in to your account"
              className="inline-flex items-center gap-2 border border-[#e6d5bb] rounded-sm px-4 py-2.5 text-[#241B19] text-[13px] font-medium hover:bg-[#f4f4f5] hover:text-[#650D1B] transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </Link>
            <button
              onClick={() => setEnquiryModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#650D1B] hover:bg-[#4A101B] text-[#ffffff] text-[13px] font-semibold px-5 py-3 rounded-sm hover:shadow transition-all group"
            >
              <span>{navData.enquireButton.label}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search jewellery"
              aria-expanded={searchOpen}
              className="p-2 text-[#650D1B] rounded-lg hover:bg-[#f4f4f5]"
            >
              <Search className="w-5 h-5" />
            </button>
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative p-2 text-[#650D1B] rounded-lg hover:bg-[#f4f4f5]"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C18A32] px-1 text-[9px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Cart (${cartCount})`}
              className="relative p-2 text-[#650D1B] rounded-lg hover:bg-[#f4f4f5]"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#650D1B] px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <Link
              href="/auth/mobile-signin"
              aria-label="Sign in to your account"
              className="p-2 text-[#650D1B] rounded-lg hover:bg-[#f4f4f5]"
            >
              <User className="w-5 h-5" />
            </Link>
            <button
              onClick={() => setEnquiryModalOpen(true)}
              className="bg-[#650D1B] text-[#ffffff] text-[12px] font-semibold px-3 py-2 rounded-sm"
            >
              Enquire
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu" aria-expanded={mobileMenuOpen}
              className="p-2 text-[#650D1B] rounded-lg hover:bg-[#f4f4f5] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="border-t border-[#e5d5bc] bg-[#fffaf0]">
            <form onSubmit={submitHeaderSearch} className="mx-auto flex max-w-[1440px] items-center gap-2 px-3 py-2.5 sm:px-8 xl:px-14">
              <Search className="h-4 w-4 shrink-0 text-[#986530]" />
              <input
                type="search"
                autoFocus
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search gold rings, bridal jhumkas, mangalsutra, nath, silver..."
                className="h-10 flex-1 bg-transparent text-sm text-[#241B19] placeholder:text-[#9a7b6d] focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 rounded-sm bg-[#650D1B] px-4 text-xs font-semibold text-white hover:bg-[#4A101B]"
              >
                Search
              </button>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#7a5b4e] hover:text-[#590f1e]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <dialog
          ref={drawer}
          aria-label="Main navigation"
          onCancel={() => setMobileMenuOpen(false)}
          onClick={event => {
            if (event.target === event.currentTarget || (event.target as Element).closest("a")) {
              setMobileMenuOpen(false);
            }
          }}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent backdrop:bg-black/60"
        >
          <div className="ml-auto flex h-full w-[90%] max-w-sm flex-col overflow-y-auto bg-[#fffdf9] p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#e7e5e4]">
              <BrandLogo />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#650D1B] hover:bg-[#f4f4f5] rounded-full"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Nav Links */}
            <div className="py-6 flex-1 space-y-2">
              {navData.mainNav.map((item) => {
                if (item.label === "Collections") {
                  return (
                    <div key={item.label} className="border-b border-[#e7e5e4]/60 pb-3">
                      <Link href="/collections" className="block px-3 py-2 text-[14px] font-bold uppercase tracking-wider text-[#650D1B]">
                        Collections
                      </Link>
                      <div className="grid grid-cols-2 gap-3 px-3 pt-2">
                        {ACTIVE_COLLECTION_AUDIENCES.map((audience) => (
                          <div key={audience.id} className="rounded-lg bg-[#fbf6ee] p-2">
                            <Link href={collectionHref(audience.id, "all")} className="font-serif text-lg font-semibold text-[#650D1B]">
                              {audience.label}
                            </Link>
                            <div className="mt-1 space-y-0.5">
                              {audience.categories.slice(1).map(([label, category]) => (
                                <Link key={category} href={collectionHref(audience.id, category)} className="block py-1 text-[11px] text-[#544038] hover:text-[#650D1B]">
                                  {label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (item.children) {
                  return (
                    <div key={item.label} className="border-b border-[#e7e5e4]/60 pb-2">
                      <div className="text-[14px] font-bold text-[#650D1B] px-3 py-2 uppercase tracking-wider">
                        {item.label}
                      </div>
                      <div className="pl-4 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`block px-3 py-2 rounded-md text-[14px] font-medium transition-colors ${
                              pathname === child.href
                                ? "bg-[#650D1B] text-white"
                                : "text-[#241B19] hover:bg-[#f4f4f5]"
                            }`}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                }

                const active = isActive(item.href);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`block px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors ${
                      active
                        ? "bg-[#650D1B] text-[#ffffff] font-semibold"
                        : "text-[#241B19] hover:bg-[#f4f4f5]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="pt-4 space-y-2">
                <Link
                  href="/jewellery-care"
                  className="block px-3 py-2 text-[14px] font-medium text-[#65564E] hover:text-[#650D1B]"
                >
                  Jewellery Care Guide
                </Link>
                <Link
                  href="/faqs"
                  className="block px-3 py-2 text-[14px] font-medium text-[#65564E] hover:text-[#650D1B]"
                >
                  FAQs
                </Link>
              </div>
            </div>

            {/* Mobile Footer Actions */}
            <div className="pt-4 border-t border-[#e7e5e4] space-y-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setEnquiryModalOpen(true);
                }}
                className="w-full bg-[#650D1B] text-[#ffffff] py-3 rounded-full font-semibold text-center text-sm shadow hover:bg-[#4A101B]"
              >
                Enquire Now
              </button>

              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <a
                  href={`tel:${siteData.phone}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-[#f4f4f5] rounded-lg text-[#650D1B] font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Us</span>
                </a>
                <a
                  href={siteData.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-[#25D366]/15 text-[#128C7E] rounded-lg font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </dialog>
      )}

      {/* Global Interactive Enquiry Modal */}
      <EnquiryModal isOpen={enquiryModalOpen} onClose={() => setEnquiryModalOpen(false)} />
    </>
  );
}
