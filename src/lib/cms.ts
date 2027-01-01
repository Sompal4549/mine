import { revalidatePath, unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import fallbackNavigation from "@/data/navigation.json";
import { prisma } from "@/lib/prisma";

export type CmsSectionType =
  | "hero"
  | "rich-text"
  | "feature-grid"
  | "image-text"
  | "gallery"
  | "faq"
  | "cta";

export type CmsSection = {
  id: string;
  type: CmsSectionType;
  enabled?: boolean;
  data: Record<string, unknown>;
};

export type CmsDocument = {
  version: 1;
  sections: CmsSection[];
};

export type CmsPageInput = {
  slug: string;
  title: string;
  status?: "draft" | "published";
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string[];
  ogImage?: string | null;
  canonicalUrl?: string | null;
  noIndex?: boolean;
  content: CmsDocument;
};

export type CmsSiteSettings = {
  header: typeof fallbackNavigation;
  footer: typeof fallbackNavigation.footerLinks;
  seo: {
    title: string;
    description: string;
    ogImage: string;
  };
};

export const CMS_SECTION_TYPES: CmsSectionType[] = [
  "hero",
  "rich-text",
  "feature-grid",
  "image-text",
  "gallery",
  "faq",
  "cta",
];

export const RESERVED_ROUTES = new Set([
  "about",
  "admin",
  "api",
  "auth",
  "calculators",
  "cart",
  "checkout",
  "collections",
  "contact",
  "doorstep-service",
  "faqs",
  "gallery",
  "jewellery-care",
  "jewellery-guide",
  "live-metal-rates",
  "partners",
  "privacy",
  "product",
  "refund-policy",
  "services",
  "terms",
  "testimonials",
  "track-order",
  "try-on",
  "trust-centre",
  "wishlist",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function validateSiteSettings(value: unknown): value is CmsSiteSettings {
  if (!isRecord(value) || !isRecord(value.header) || !isRecord(value.footer) || !isRecord(value.seo)) return false;
  const header = value.header;
  const footer = value.footer;
  const seo = value.seo;
  return (
    Array.isArray(header.mainNav) &&
    isRecord(header.enquireButton) &&
    typeof header.enquireButton.label === "string" &&
    typeof header.enquireButton.href === "string" &&
    Array.isArray(footer.quickLinks) &&
    Array.isArray(footer.services) &&
    typeof seo.title === "string" &&
    typeof seo.description === "string" &&
    typeof seo.ogImage === "string"
  );
}

function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export function normalizeCmsSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9/-]+/g, "-")
    .replace(/-{2,}/g, "-");
}

export function validateCmsDocument(value: unknown): value is CmsDocument {
  if (!value || typeof value !== "object") return false;
  const document = value as Partial<CmsDocument>;
  if (document.version !== 1 || !Array.isArray(document.sections)) return false;
  return document.sections.every((section) => {
    if (!section || typeof section !== "object") return false;
    return (
      typeof section.id === "string" &&
      section.id.length > 0 &&
      typeof section.type === "string" &&
      CMS_SECTION_TYPES.includes(section.type as CmsSectionType) &&
      !!section.data &&
      typeof section.data === "object"
    );
  });
}

function fallbackSettings(): CmsSiteSettings {
  return {
    header: fallbackNavigation,
    footer: fallbackNavigation.footerLinks,
    seo: {
      title: "Shri Swami Jewellers | Legacy of Trust",
      description:
        "Trusted jewellery design, repair and family craftsmanship across Delhi NCR and Bihar.",
      ogImage: "/images/og/og-default.jpg",
    },
  };
}

export async function getPublishedPage(slug: string) {
  if (!hasDatabase()) return null;
  try {
    return await prisma.cmsPage.findFirst({
      where: { slug: normalizeCmsSlug(slug), status: "published" },
    });
  } catch {
    return null;
  }
}

export async function listCmsPages() {
  if (!hasDatabase()) return [];
  try {
    return await prisma.cmsPage.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        updatedAt: true,
        publishedAt: true,
        seoTitle: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getCmsPageById(id: string) {
  if (!hasDatabase()) return null;
  return prisma.cmsPage.findUnique({ where: { id } });
}

export async function saveCmsPage(input: CmsPageInput, id?: string) {
  if (!hasDatabase()) {
    throw new Error("DATABASE_URL is required for CMS persistence.");
  }

  const slug = normalizeCmsSlug(input.slug);
  const firstSegment = slug.split("/")[0];
  if (!slug || slug.startsWith("/") || slug.endsWith("/") || slug.includes("//") || RESERVED_ROUTES.has(firstSegment)) {
    throw new Error("Choose a unique URL path that does not conflict with the main website routes.");
  }
  if (!input.title.trim() || !validateCmsDocument(input.content)) {
    throw new Error("A title and a valid page document are required.");
  }

  const data = {
    slug,
    title: input.title.trim().slice(0, 160),
    status: input.status === "published" ? "published" : "draft",
    seoTitle: input.seoTitle?.trim().slice(0, 160) || null,
    seoDescription: input.seoDescription?.trim().slice(0, 320) || null,
    seoKeywords: Array.isArray(input.seoKeywords)
      ? input.seoKeywords.map((keyword) => keyword.trim()).filter(Boolean).slice(0, 25)
      : [],
    ogImage: input.ogImage?.trim() || null,
    canonicalUrl: input.canonicalUrl?.trim() || null,
    noIndex: Boolean(input.noIndex),
    content: input.content as unknown as Prisma.InputJsonValue,
    ...(input.status === "published" ? { publishedAt: new Date() } : {}),
  };

  return prisma.$transaction(async (transaction) => {
    const page = id
      ? await transaction.cmsPage.update({ where: { id }, data })
      : await transaction.cmsPage.create({ data });

    await transaction.cmsPageRevision.create({
      data: {
        pageId: page.id,
        action: id ? "updated" : "created",
        snapshot: page,
      },
    });
    revalidatePath(`/${page.slug}`);
    return page;
  });
}

export async function deleteCmsPage(id: string) {
  if (!hasDatabase()) throw new Error("DATABASE_URL is required for CMS persistence.");
  return prisma.cmsPage.delete({ where: { id } });
}

export async function getSiteSettings(): Promise<CmsSiteSettings> {
  if (!hasDatabase()) return fallbackSettings();
  try {
    const getCached = unstable_cache(
      async () => prisma.cmsSiteSettings.findUnique({ where: { id: "global" } }),
      ["cms-site-settings"],
      { revalidate: 60, tags: ["cms-site-settings"] }
    );
    const settings = await getCached();
    if (!settings) return fallbackSettings();
    return {
      header: settings.header as typeof fallbackNavigation,
      footer: settings.footer as typeof fallbackNavigation.footerLinks,
      seo: settings.seo as CmsSiteSettings["seo"],
    };
  } catch {
    return fallbackSettings();
  }
}

export async function saveSiteSettings(settings: CmsSiteSettings) {
  if (!hasDatabase()) throw new Error("DATABASE_URL is required for CMS persistence.");
  if (!validateSiteSettings(settings)) throw new Error("Header, footer or SEO settings have an invalid structure.");
  const saved = await prisma.cmsSiteSettings.upsert({
    where: { id: "global" },
    create: { id: "global", header: settings.header, footer: settings.footer, seo: settings.seo },
    update: { header: settings.header, footer: settings.footer, seo: settings.seo },
  });
  revalidatePath("/", "layout");
  return saved;
}
