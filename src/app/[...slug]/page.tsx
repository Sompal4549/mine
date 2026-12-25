import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CmsPageRenderer from "@/components/cms/CmsPageRenderer";
import { getPublishedPage, type CmsDocument } from "@/lib/cms";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string[] }> };

async function loadPage(params: Props["params"]) {
  const { slug } = await params;
  if (!slug || slug.length === 0) return null;
  return getPublishedPage(slug.join("/"));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadPage(params);
  if (!page) return {};
  const title = page.seoTitle || page.title;
  return {
    title,
    description: page.seoDescription || `${page.title} | ${SITE_NAME}`,
    keywords: page.seoKeywords,
    alternates: { canonical: page.canonicalUrl || `${SITE_URL}/${page.slug}` },
    robots: page.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description: page.seoDescription || page.title,
      url: `${SITE_URL}/${page.slug}`,
      images: [{ url: page.ogImage || DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: page.title }],
    },
  };
}

export default async function CmsCatchAllPage({ params }: Props) {
  const page = await loadPage(params);
  if (!page) notFound();
  return <CmsPageRenderer document={page.content as unknown as CmsDocument} />;
}
