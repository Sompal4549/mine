"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ArrowRight, Menu, X, Phone, MessageCircle } from "lucide-react";
import { LotusLogo } from "@/components/common/Ornaments";
import navData from "@/data/navigation.json";
import siteData from "@/data/site.json";
import EnquiryModal from "@/components/common/EnquiryModal";

export default function Header() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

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
          <LotusLogo />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-8">
            {navData.mainNav.map((item) => {
              if (item.children) {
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

                    {/* Dropdown Menu */}
                    {isOpen && (
                      <div className="absolute top-full left-0 w-72 bg-[#ffffff] border border-[#C18A32]/40 rounded-sm shadow-xl p-2 z-50">
                        <div className="py-1">
                          {item.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={`block px-3 py-2 rounded-lg transition-colors group ${
                                pathname === child.href || pathname === child.href + "/"
                                  ? "bg-[#650D1B] text-[#ffffff]"
                                  : "hover:bg-[#f4f4f5] text-[#241B19]"
                              }`}
                            >
                              <div
                                className={`text-[13px] font-semibold ${
                                  pathname === child.href || pathname === child.href + "/"
                                    ? "text-[#ffffff]"
                                    : "text-[#650D1B] group-hover:text-[#4A101B]"
                                }`}
                              >
                                {child.label}
                              </div>
                              {child.description && (
                                <p
                                  className={`text-[11px] mt-0.5 line-clamp-1 ${
                                    pathname === child.href || pathname === child.href + "/"
                                      ? "text-[#ffffff]/80"
                                      : "text-[#65564E]"
                                  }`}
                                >
                                  {child.description}
                                </p>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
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

          {/* Desktop Enquire Now Button */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => setEnquiryModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#650D1B] hover:bg-[#4A101B] text-[#ffffff] text-[13px] font-semibold px-5 py-3 rounded-sm hover:shadow transition-all group"
            >
              <span>{navData.enquireButton.label}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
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
              <LotusLogo />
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
