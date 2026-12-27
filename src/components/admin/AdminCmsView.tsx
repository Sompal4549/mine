"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FilePlus2, Loader2, Lock, LogOut, Save, Settings2, Trash2, ExternalLink } from "lucide-react";

type SectionType = "hero" | "rich-text" | "feature-grid" | "image-text" | "gallery" | "faq" | "cta";
type CmsPage = { id: string; slug: string; title: string; status: string; updatedAt: string; publishedAt?: string | null; seoTitle?: string | null; seoDescription?: string | null; seoKeywords?: string[]; ogImage?: string | null; canonicalUrl?: string | null; noIndex?: boolean; content?: { version: 1; sections: unknown[] } };

const starterDocument = { version: 1, sections: [{ id: "hero-1", type: "hero", enabled: true, data: { eyebrow: "NEW PAGE", title: "Your Page Title", description: "Add a clear description for this page.", image: "/images/og/og-default.jpg", ctaLabel: "Contact Us", ctaHref: "/contact" } }] };
const templates: Record<SectionType, unknown> = {
  hero: { id: "hero-new", type: "hero", enabled: true, data: { eyebrow: "SECTION LABEL", title: "Hero title", description: "Hero description", image: "/images/og/og-default.jpg", ctaLabel: "Learn More", ctaHref: "/contact" } },
  "rich-text": { id: "text-new", type: "rich-text", enabled: true, data: { heading: "Section heading", body: ["Write the first paragraph here."] } },
  "feature-grid": { id: "features-new", type: "feature-grid", enabled: true, data: { heading: "Why choose us", items: [{ title: "Feature title", description: "Feature description" }] } },
  "image-text": { id: "image-text-new", type: "image-text", enabled: true, data: { title: "Image and text section", description: "Add supporting content here.", image: "/images/og/og-default.jpg", ctaLabel: "Explore", ctaHref: "/contact" } },
  gallery: { id: "gallery-new", type: "gallery", enabled: true, data: { heading: "Gallery", items: [{ title: "Image title", description: "Image description", image: "/images/og/og-default.jpg", alt: "Jewellery" }] } },
  faq: { id: "faq-new", type: "faq", enabled: true, data: { heading: "Frequently Asked Questions", items: [{ question: "Question", answer: "Answer" }] } },
  cta: { id: "cta-new", type: "cta", enabled: true, data: { title: "Ready to discuss your requirement?", description: "Contact our team for help.", buttonText: "Contact Us", href: "/contact" } },
};

function pretty(value: unknown) { return JSON.stringify(value, null, 2); }

export default function AdminCmsView() {
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState("");
  const [authError, setAuthError] = useState("");
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selected, setSelected] = useState<CmsPage | null>(null);
  const [tab, setTab] = useState<"pages" | "settings">("pages");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [noIndex, setNoIndex] = useState(false);
  const [documentText, setDocumentText] = useState(pretty(starterDocument));
  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("");
  const [seoText, setSeoText] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pagesResponse, settingsResponse] = await Promise.all([fetch("/api/admin/cms/pages", { cache: "no-store" }), fetch("/api/admin/cms/settings", { cache: "no-store" })]);
      if (pagesResponse.status === 401 || settingsResponse.status === 401) { setAuthenticated(false); return; }
      const pageData = await pagesResponse.json();
      const settingsData = await settingsResponse.json();
      setPages(pageData.pages || []);
      if (settingsData.settings) { setHeaderText(pretty(settingsData.settings.header)); setFooterText(pretty(settingsData.settings.footer)); setSeoText(pretty(settingsData.settings.seo)); }
    } catch { setMessage("Could not load CMS data."); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch("/api/admin/auth", { cache: "no-store" }).then((response) => response.json()).then((data) => { if (data.authenticated) { setAuthenticated(true); loadData(); } }).finally(() => setChecked(true)); }, [loadData]);

  function selectPage(page: CmsPage) {
    setSelected(page); setSlug(page.slug); setTitle(page.title); setStatus(page.status === "published" ? "published" : "draft");
    setSeoTitle(page.seoTitle || ""); setSeoDescription(page.seoDescription || ""); setSeoKeywords((page.seoKeywords || []).join(", ")); setOgImage(page.ogImage || ""); setNoIndex(Boolean(page.noIndex));
    fetch(`/api/admin/cms/pages?id=${encodeURIComponent(page.id)}`, { cache: "no-store" }).then((response) => response.json()).then((data) => { const full = data.page as CmsPage; setSelected(full); setDocumentText(pretty(full.content || starterDocument)); setSeoTitle(full.seoTitle || ""); setSeoDescription(full.seoDescription || ""); setSeoKeywords((full.seoKeywords || []).join(", ")); setOgImage(full.ogImage || ""); setNoIndex(Boolean(full.noIndex)); });
  }

  function newPage() { setSelected(null); setSlug(""); setTitle(""); setStatus("draft"); setSeoTitle(""); setSeoDescription(""); setSeoKeywords(""); setOgImage(""); setNoIndex(false); setDocumentText(pretty(starterDocument)); setMessage(""); }

  async function login(event: React.FormEvent) { event.preventDefault(); setAuthError(""); const response = await fetch("/api/admin/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) }); const data = await response.json(); if (!response.ok) { setAuthError(data.error || "Invalid admin access key."); return; } setAuthenticated(true); setToken(""); loadData(); }
  async function logout() { await fetch("/api/admin/auth", { method: "DELETE" }); setAuthenticated(false); setPages([]); setSelected(null); }

  async function savePage(event: React.FormEvent) {
    event.preventDefault(); setMessage("");
    let content: unknown;
    try { content = JSON.parse(documentText); } catch { setMessage("Section document is not valid JSON."); return; }
    setSaving(true);
    const response = await fetch("/api/admin/cms/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: selected?.id, slug, title, status, seoTitle, seoDescription, seoKeywords: seoKeywords.split(",").map((item) => item.trim()).filter(Boolean), ogImage, noIndex, content }) });
    const data = await response.json(); setSaving(false);
    if (!response.ok) { setMessage(data.error || "Could not save page."); return; }
    setMessage("Page saved successfully."); await loadData(); if (!selected) selectPage(data.page);
  }

  async function deletePage() { if (!selected || !window.confirm(`Delete /${selected.slug}?`)) return; const response = await fetch(`/api/admin/cms/pages?id=${encodeURIComponent(selected.id)}`, { method: "DELETE" }); if (response.ok) { setMessage("Page deleted."); newPage(); loadData(); } else setMessage("Could not delete page."); }

  async function saveSettings(event: React.FormEvent) { event.preventDefault(); setMessage(""); try { const payload = { header: JSON.parse(headerText), footer: JSON.parse(footerText), seo: JSON.parse(seoText) }; const response = await fetch("/api/admin/cms/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings: payload }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not save settings."); setHeaderText(pretty(data.settings.header)); setFooterText(pretty(data.settings.footer)); setSeoText(pretty(data.settings.seo)); setMessage("Header, footer and SEO settings saved."); } catch (error) { setMessage(error instanceof Error ? error.message : "Settings JSON is invalid."); } }

  function addTemplate(type: SectionType) { try { const content = JSON.parse(documentText); const template = templates[type] as Record<string, unknown>; content.sections = [...(Array.isArray(content.sections) ? content.sections : []), { ...template, id: `${type}-${Date.now()}` }]; setDocumentText(pretty(content)); } catch { setMessage("Fix the current section JSON before adding another section."); } }

  if (!checked) return <div className="flex min-h-[70vh] items-center justify-center"><Loader2 className="animate-spin text-[#590f1e]" /></div>;
  if (!authenticated) return <div className="flex min-h-[75vh] items-center justify-center bg-[#fcf1df] px-5"><form onSubmit={login} className="w-full max-w-md border border-[#e9dcc8] bg-white p-8"><Lock className="mb-5 text-[#590f1e]" /><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">Owner Access Only</p><h1 className="mt-2 font-serif text-3xl font-semibold text-[#590f1e]">Website CMS</h1><p className="mt-3 text-sm leading-6 text-[#58443b]">Create pages, edit sections, update SEO and manage the public site chrome.</p>{authError && <p className="mt-4 bg-red-50 p-3 text-sm text-red-700">{authError}</p>}<input type="password" required value={token} onChange={(event) => setToken(event.target.value)} placeholder="Enter ADMIN_API_TOKEN" className="mt-6 w-full border border-[#dfcfb7] bg-[#fbf5ea] px-4 py-3 text-sm" /><button className="mt-4 flex w-full items-center justify-center gap-2 bg-[#590f1e] py-3 text-sm font-semibold text-white"><Lock size={15} /> Unlock CMS</button></form></div>;

  return <div className="min-h-[80vh] bg-[#fafaf9] px-4 py-8 text-[#544038] sm:px-6"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 border-b border-[#e9dcc8] pb-6 md:flex-row md:items-end"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">Private Admin Console</p><h1 className="mt-2 font-serif text-4xl font-semibold text-[#590f1e]">Website CMS</h1></div><div className="flex flex-wrap gap-2"><Link href="/admin/invoices" className="border border-[#C18A32] bg-[#fff8ec] px-4 py-2 text-xs font-semibold text-[#590f1e]">Invoices &amp; Estimates</Link><Link href="/admin/partners" className="border border-[#590f1e] px-4 py-2 text-xs font-semibold text-[#590f1e]">Partners Admin</Link><button onClick={logout} className="flex items-center gap-2 bg-[#460b18] px-4 py-2 text-xs font-semibold text-[#f5d69e]"><LogOut size={14} /> Lock / Logout</button></div></div><div className="mt-6 flex gap-2 border-b border-[#e9dcc8]"><button onClick={() => setTab("pages")} className={`px-4 py-3 text-sm font-semibold ${tab === "pages" ? "border-b-2 border-[#590f1e] text-[#590f1e]" : "text-[#765548]"}`}>Pages</button><button onClick={() => setTab("settings")} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold ${tab === "settings" ? "border-b-2 border-[#590f1e] text-[#590f1e]" : "text-[#765548]"}`}><Settings2 size={15} /> Header, Footer & SEO</button></div>{message && <div className="mt-5 border border-[#c49a59] bg-[#fff8ec] px-4 py-3 text-sm text-[#590f1e]">{message}</div>}
  {tab === "settings" ? <form onSubmit={saveSettings} className="mt-6 grid gap-6 lg:grid-cols-3"><Editor label="Header navigation JSON" value={headerText} onChange={setHeaderText} /><Editor label="Footer links JSON" value={footerText} onChange={setFooterText} /><Editor label="Global SEO JSON" value={seoText} onChange={setSeoText} /><button className="flex items-center justify-center gap-2 bg-[#590f1e] px-5 py-3 text-sm font-semibold text-white lg:col-span-3"><Save size={15} /> Save Site Settings</button></form> : <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]"><aside className="border border-[#e9dcc8] bg-white p-4"><div className="flex items-center justify-between"><h2 className="font-serif text-2xl font-semibold text-[#590f1e]">Pages</h2><button onClick={newPage} title="Create page" className="bg-[#590f1e] p-2 text-white"><FilePlus2 size={16} /></button></div><button onClick={newPage} className="mt-4 w-full border border-dashed border-[#c49a59] px-3 py-2 text-left text-xs font-semibold text-[#590f1e]">+ Create a new page</button><div className="mt-4 space-y-2">{loading ? <Loader2 className="animate-spin text-[#590f1e]" /> : pages.map((page) => <button key={page.id} onClick={() => selectPage(page)} className={`w-full border p-3 text-left ${selected?.id === page.id ? "border-[#590f1e] bg-[#fbf5ea]" : "border-[#e9dcc8]"}`}><span className="block text-sm font-semibold text-[#590f1e]">{page.title}</span><span className="mt-1 block text-xs text-[#765548]">/{page.slug} · {page.status}</span></button>)}</div></aside><form onSubmit={savePage} className="border border-[#e9dcc8] bg-white p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-3xl font-semibold text-[#590f1e]">{selected ? "Edit Page" : "Create Page"}</h2><div className="flex gap-2">{selected && status === "published" && <Link href={`/${slug}`} target="_blank" className="flex items-center gap-2 border border-[#590f1e] px-3 py-2 text-xs font-semibold text-[#590f1e]"><ExternalLink size={14} /> Preview</Link>}{selected && <button type="button" onClick={deletePage} className="flex items-center gap-2 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"><Trash2 size={14} /> Delete</button>}</div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Page title" value={title} onChange={setTitle} required /><Field label="URL slug or path" value={slug} onChange={setSlug} required /><Field label="SEO title" value={seoTitle} onChange={setSeoTitle} /><Field label="OG image path or URL" value={ogImage} onChange={setOgImage} /></div><label className="mt-4 block text-xs font-semibold text-[#590f1e]">SEO description<textarea value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} rows={2} className="mt-1 w-full border border-[#dfcfb7] bg-[#fbf5ea] p-3 text-sm" /></label><label className="mt-4 block text-xs font-semibold text-[#590f1e]">SEO keywords <input value={seoKeywords} onChange={(event) => setSeoKeywords(event.target.value)} placeholder="bridal jewellery, custom design" className="mt-1 w-full border border-[#dfcfb7] bg-[#fbf5ea] p-3 text-sm" /></label><div className="mt-4 flex flex-wrap items-center gap-4"><label className="text-sm font-semibold text-[#590f1e]"><input type="radio" checked={status === "draft"} onChange={() => setStatus("draft")} /> Draft</label><label className="text-sm font-semibold text-[#590f1e]"><input type="radio" checked={status === "published"} onChange={() => setStatus("published")} /> Published</label><label className="text-sm font-semibold text-[#590f1e]"><input type="checkbox" checked={noIndex} onChange={(event) => setNoIndex(event.target.checked)} /> No-index</label></div><div className="mt-6"><div className="flex flex-wrap items-center justify-between gap-3"><label className="text-xs font-semibold uppercase tracking-[.15em] text-[#590f1e]">Page sections JSON</label><div className="flex flex-wrap gap-1">{(Object.keys(templates) as SectionType[]).map((type) => <button type="button" key={type} onClick={() => addTemplate(type)} className="border border-[#dfcfb7] px-2 py-1 text-[10px] font-semibold uppercase text-[#590f1e]">+ {type}</button>)}</div></div><textarea value={documentText} onChange={(event) => setDocumentText(event.target.value)} spellCheck={false} className="mt-2 min-h-[520px] w-full border border-[#dfcfb7] bg-[#241b19] p-4 font-mono text-xs leading-6 text-[#f5d69e]" /></div><button disabled={saving} className="mt-6 flex items-center gap-2 bg-[#590f1e] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"><Save size={15} /> {saving ? "Saving..." : "Save Page"}</button></form></div>}
  </div></div>;
}

function Field({ label, value, onChange, required }: { label: string; value: string; onChange: (value: string) => void; required?: boolean }) { return <label className="block text-xs font-semibold text-[#590f1e]">{label}<input required={required} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full border border-[#dfcfb7] bg-[#fbf5ea] p-3 text-sm" /></label>; }
function Editor({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <label className="block text-xs font-semibold text-[#590f1e]">{label}<textarea value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} className="mt-2 min-h-[520px] w-full border border-[#dfcfb7] bg-[#241b19] p-4 font-mono text-xs leading-6 text-[#f5d69e]" /></label>; }
