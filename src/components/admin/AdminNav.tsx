"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

const TABS = [
  { key: "overview", label: "Overview", href: "/admin" },
  { key: "orders", label: "Orders", href: "/admin/orders" },
  { key: "products", label: "Products", href: "/admin/products" },
  { key: "invoices", label: "Invoices", href: "/admin/invoices" },
  { key: "inbox", label: "Inbox", href: "/admin/inbox" },
  { key: "coupons", label: "Coupons", href: "/admin/coupons" },
  { key: "reviews", label: "Reviews", href: "/admin/reviews" },
  { key: "cms", label: "CMS", href: "/admin/cms" },
  { key: "partners", label: "Partners", href: "/admin/partners" },
] as const;

export type AdminTabKey = (typeof TABS)[number]["key"];

export default function AdminNav({ active }: { active: AdminTabKey }) {
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.refresh();
    window.location.reload();
  };

  return (
    <header className="mb-6 rounded-2xl bg-[#590f1e] px-5 py-4 text-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#f5d69e]">Shri Swami Jewellers</p>
          <h1 className="font-serif text-2xl font-semibold">Admin Command Center</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#f5d69e]/40 px-3 py-1.5 text-xs font-semibold text-[#f5d69e] hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>
      <nav aria-label="Admin sections" className="mt-3 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              active === t.key
                ? "bg-[#f5d69e] text-[#490b19]"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
