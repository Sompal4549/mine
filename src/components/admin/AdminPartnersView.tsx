"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import type { Partner, PartnerCategory } from "@/lib/partners";

const CATEGORIES: PartnerCategory[] = [
  "Hallmarking & Testing",
  "Karigar Workshop",
  "Diamond & Gemstone",
  "Regional Showroom",
  "Bridal & Wedding",
];

const PRESET_IMAGES = [
  { label: "Kundan Choker", src: "/images/partners/partner-1.jpg" },
  { label: "Arya Necklace", src: "/images/partners/partner-2.jpg" },
  { label: "916 Gold Bangles", src: "/images/partners/partner-3.jpg" },
  { label: "Gold Jhumkas", src: "/images/partners/partner-4.jpg" },
  { label: "Karigar at Work", src: "/images/partners/partner-5.jpg" },
  { label: "Goldsmith Tools", src: "/images/partners/partner-6.jpg" },
];

export default function AdminPartnersView() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [partners, setPartners] = useState<Partner[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(false);
  const [search, setSearch] = useState("");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Add Partner form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState<PartnerCategory>("Hallmarking & Testing");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [logo, setLogo] = useState("/images/partners/partner-1.jpg");
  const [featured, setFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchPartners = useCallback(async () => {
    setLoadingPartners(true);
    try {
      const res = await fetch("/api/partners?scope=all", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to load partners");
      const data = await res.json();
      setPartners(data.partners || []);
    } catch {
      setStatusMsg({ type: "err", text: "Could not load partners list." });
    } finally {
      setLoadingPartners(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = await res.json();
        if (active && data?.authenticated) {
          setAuthenticated(true);
          fetchPartners();
        }
      } catch {
        // ignore
      } finally {
        if (active) setAuthChecked(true);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, [fetchPartners]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid admin access key.");
        return;
      }
      setAuthenticated(true);
      setTokenInput("");
      fetchPartners();
    } catch {
      setAuthError("Unable to verify access key. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setPartners([]);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatusMsg({ type: "err", text: "Image must be under 2MB." });
      return;
    }
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      setStatusMsg({ type: "err", text: "Upload PNG, JPEG, or WebP image." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogo(reader.result as string);
      setStatusMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          city,
          description,
          phone,
          website,
          logo,
          featured,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Failed to add partner." });
        return;
      }
      setPartners((prev) => [data.partner, ...prev]);
      setName("");
      setCity("");
      setDescription("");
      setPhone("");
      setWebsite("");
      setFeatured(false);
      setStatusMsg({ type: "ok", text: `Partner "${data.partner.name}" added successfully!` });
    } catch {
      setStatusMsg({ type: "err", text: "Network error while adding partner." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: string, field: "active" | "featured", current: boolean) => {
    setStatusMsg(null);
    try {
      const res = await fetch("/api/partners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, [field]: !current }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Update failed." });
        return;
      }
      setPartners((prev) => prev.map((p) => (p.id === id ? data.partner : p)));
    } catch {
      setStatusMsg({ type: "err", text: "Could not update partner." });
    }
  };

  const handleDelete = async (id: string, partnerName: string) => {
    if (!window.confirm(`Remove "${partnerName}" from partners?`)) return;
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/partners?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setStatusMsg({ type: "err", text: "Could not delete partner." });
        return;
      }
      setPartners((prev) => prev.filter((p) => p.id !== id));
      setStatusMsg({ type: "ok", text: `Removed "${partnerName}".` });
    } catch {
      setStatusMsg({ type: "err", text: "Network error while deleting partner." });
    }
  };

  const filtered = partners.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase())
  );

  if (!authChecked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#fcf1df] text-[#590f1e]">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-[75vh] bg-[#fcf1df] px-4 py-16 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-[#e9dcc8] p-8 shadow-sm">
          <div className="w-12 h-12 bg-[#590f1e] text-[#f5d69e] flex items-center justify-center mb-5">
            <Lock size={22} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
            Owner Access Only
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#590f1e]">
            Partners Admin Portal
          </h1>
          <p className="mt-2 text-sm text-[#58443b] leading-6">
            Enter your private Admin Access Key to add, edit, or manage Shri Swami Jewellers partners.
          </p>

          {authError && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2.5">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#590f1e] mb-1.5">
                Admin Access Key
              </label>
              <input
                type="password"
                required
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Enter ADMIN_API_TOKEN"
                className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-4 py-3 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-[#590f1e] hover:bg-[#780e26] text-white py-3.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {authLoading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
              <span>{authLoading ? "Verifying..." : "Unlock Admin Dashboard"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#fafaf9] text-[#544038] pb-16">
      {/* Header */}
      <section className="bg-[#fcf1df] border-b border-[#e9dcc8] px-5 py-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
              Private Admin Console
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#590f1e]">
              Manage Partners &amp; Associates
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/partners"
              target="_blank"
              className="inline-flex items-center gap-2 border border-[#590f1e] bg-white px-4 py-2.5 text-xs font-semibold text-[#590f1e] hover:bg-[#fbf5ea]"
            >
              <ExternalLink size={14} />
              <span>View Public Partners Page</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-[#460b18] px-4 py-2.5 text-xs font-semibold text-[#f5d69e] hover:bg-[#590f1e]"
            >
              <LogOut size={14} />
              <span>Lock / Logout</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add Partner Form (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#e9dcc8] p-6 shadow-xs space-y-5">
          <div className="border-b border-[#e9dcc8] pb-3">
            <h2 className="font-serif text-2xl font-semibold text-[#590f1e] flex items-center gap-2">
              <Plus size={20} className="text-[#855725]" />
              <span>Add New Partner</span>
            </h2>
            <p className="text-xs text-[#65564E] mt-1">
              Partners added here appear immediately on the public /partners page.
            </p>
          </div>

          {statusMsg && (
            <div
              className={`px-3.5 py-2.5 text-xs font-medium border flex items-center gap-2 ${
                statusMsg.type === "ok"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {statusMsg.type === "ok" && <CheckCircle2 size={15} />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleAddPartner} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#590f1e] mb-1">
                Partner / Workshop Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Patliputra BIS Hallmarking Lab"
                className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-3.5 py-2.5 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#590f1e] mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                  className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-3 py-2.5 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#590f1e] mb-1">
                  City / Region *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Delhi NCR / Chhapra"
                  className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-3.5 py-2.5 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#590f1e] mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe their expertise, certifications, or role..."
                className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-3.5 py-2.5 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#590f1e] mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-3.5 py-2.5 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#590f1e] mb-1">
                  Website URL (Optional)
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-[#dfcfb7] bg-[#fbf5ea] px-3.5 py-2.5 text-sm text-[#241B19] focus:outline-none focus:border-[#590f1e]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#590f1e]">
                Partner Photo / Banner
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_IMAGES.map((img) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setLogo(img.src)}
                    className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                      logo === img.src
                        ? "bg-[#590f1e] text-white border-[#590f1e]"
                        : "bg-[#fbf5ea] text-[#590f1e] border-[#dfcfb7] hover:border-[#590f1e]"
                    }`}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer border border-[#dfcfb7] bg-[#fbf5ea] px-3 py-2 text-xs font-semibold text-[#590f1e] hover:border-[#590f1e]">
                  <Upload size={14} />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-[#65564E] truncate">
                  {logo.startsWith("data:") ? "Custom uploaded image ready" : logo}
                </span>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#590f1e]"
              />
              <span className="text-xs font-semibold text-[#590f1e]">
                Mark as Key Associate (Featured badge)
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#590f1e] hover:bg-[#780e26] text-white py-3.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              <span>{submitting ? "Saving Partner..." : "Save & Publish Partner"}</span>
            </button>
          </form>
        </div>

        {/* Right: Partner List (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#e9dcc8] p-4">
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="text-[#590f1e]">Total: {partners.length}</span>
              <span className="text-emerald-700">
                Active: {partners.filter((p) => p.active).length}
              </span>
              <span className="text-[#855725]">
                Featured: {partners.filter((p) => p.featured).length}
              </span>
            </div>
            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#855725]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search partners..."
                className="w-full border border-[#dfcfb7] bg-[#fbf5ea] pl-9 pr-3 py-2 text-xs text-[#241B19] focus:outline-none focus:border-[#590f1e]"
              />
            </div>
          </div>

          {loadingPartners ? (
            <div className="bg-white border border-[#e9dcc8] p-12 text-center">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#590f1e]" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-[#e9dcc8] p-12 text-center text-sm text-[#65564E]">
              No matching partners found.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className={`bg-white border p-4 sm:p-5 flex flex-col sm:flex-row gap-4 transition-opacity ${
                    p.active ? "border-[#e9dcc8]" : "border-gray-200 opacity-65"
                  }`}
                >
                  <div className="relative w-full sm:w-36 aspect-[4/3] bg-[#f8f1e6] flex-shrink-0 overflow-hidden">
                    <Image
                      src={p.logo || "/images/home/temple.webp"}
                      alt={p.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#855725]">
                      <span>{p.category}</span>
                      <span>&middot;</span>
                      <span>{p.city}</span>
                      {!p.active && (
                        <span className="bg-gray-200 text-gray-700 px-2 py-0.5">Hidden</span>
                      )}
                      {p.featured && (
                        <span className="bg-[#460b18] text-[#f5d69e] px-2 py-0.5">
                          Key Associate
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#590f1e] truncate">
                      {p.name}
                    </h3>
                    <p className="text-xs text-[#58443b] leading-relaxed line-clamp-2">
                      {p.description}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggle(p.id, "active", p.active)}
                        className="inline-flex items-center gap-1 border border-[#dfcfb7] bg-[#fbf5ea] px-2.5 py-1 text-[11px] font-semibold text-[#590f1e] hover:border-[#590f1e]"
                      >
                        {p.active ? <EyeOff size={12} /> : <Eye size={12} />}
                        <span>{p.active ? "Hide" : "Show"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggle(p.id, "featured", p.featured)}
                        className="inline-flex items-center gap-1 border border-[#dfcfb7] bg-[#fbf5ea] px-2.5 py-1 text-[11px] font-semibold text-[#855725] hover:border-[#855725]"
                      >
                        <Star size={12} className={p.featured ? "fill-current" : ""} />
                        <span>{p.featured ? "Unfeature" : "Feature"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.name)}
                        className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100 ml-auto"
                      >
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
