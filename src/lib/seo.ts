import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://mine-eight-opal.vercel.app")
).replace(/\/$/, "");
export const SITE_NAME = "Shri Swami Jewellers";

export const DEFAULT_OG_IMAGE = "/images/og/og-default.jpg";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function ogImageType(pathOrUrl: string): string | undefined {
  const clean = pathOrUrl.split("?")[0].toLowerCase();
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  return undefined;
}

interface PageSEO {
  /** Page title WITHOUT the brand suffix (layout template appends it). */
  title: string;
  description: string;
  /** Route path, e.g. "/about". Root page uses "/". */
  path?: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  type?: "website" | "article";
}

export function pageMetadata({
  title,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  keywords,
  type = "website",
}: PageSEO): Metadata {
  const url = `${SITE_URL}${path}`;
  const socialTitle = `${title} | ${SITE_NAME}`;
  const alt = imageAlt ?? SITE_NAME;
  const absoluteImage = toAbsoluteUrl(image);
  const imageType = ogImageType(absoluteImage);

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      title: socialTitle,
      description,
      images: [
        {
          url: absoluteImage,
          secureUrl: absoluteImage.startsWith("https://") ? absoluteImage : undefined,
          ...(imageType ? { type: imageType } : {}),
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: absoluteImage, alt }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}
