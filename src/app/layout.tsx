import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import FloatingWhatsApp from "@/components/common/FloatingWhatsApp";
import StoreProvider from "@/components/store/StoreProvider";
import AuthProvider from "@/components/auth/AuthProvider";
import {
  SITE_NAME,
  SITE_URL,
  DEFAULT_OG_IMAGE,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  toAbsoluteUrl,
  ogImageType,
} from "@/lib/seo";
import { organizationJsonLd } from "@/lib/structured-data";
import { getSiteSettings } from "@/lib/cms";

const DEFAULT_TITLE =
  "Shri Swami Jewellers | Legacy of Trust, Art of Craftsmanship Since 1966";
const DEFAULT_DESCRIPTION =
  "Shri Swami Jewellers - Doorstep jewellery repair, custom jewellery design and trusted partner support across Delhi NCR, Chhapra and Siwan, backed by 60 years of family craftsmanship.";

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Shri Swami Jewellers",
    "Doorstep Jewellery Repair Delhi",
    "Jewellery Repair Bihar",
    "Custom Jewellery Design",
    "Jewellery Repair Chhapra",
    "Jewellery Repair Siwan",
    "Urgent Doorstep Jewellery Repair",
    "Traditional Indian Gold Jewellery",
    "Antique Jewellery Restoration",
    "Shri Swamy Nath Sah",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "jewellery",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: "Shri Swami Jewellers - Heritage Gold Jewellery Craftsmanship",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: "Shri Swami Jewellers - Heritage Gold Jewellery Craftsmanship",
      },
    ],
  },
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.seo.title || DEFAULT_TITLE;
  const description = settings.seo.description || DEFAULT_DESCRIPTION;
  const image = toAbsoluteUrl(settings.seo.ogImage || DEFAULT_OG_IMAGE);
  const imageType = ogImageType(image);
  return {
    ...baseMetadata,
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    openGraph: {
      ...baseMetadata.openGraph,
      title,
      description,
      images: [
        {
          url: image,
          secureUrl: image.startsWith("https://") ? image : undefined,
          ...(imageType ? { type: imageType } : {}),
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: `${SITE_NAME} social preview`,
        },
      ],
    },
    twitter: {
      ...baseMetadata.twitter,
      title,
      description,
      images: [{ url: image, alt: `${SITE_NAME} social preview` }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cmsSettings = await getSiteSettings();
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600;1,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,600;1,700&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&family=Lato:ital,wght@0,300;0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#fafaf9] text-[#241B19] antialiased selection:bg-[#C18A32] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <AuthProvider session={session}>
          <StoreProvider>
            <AnnouncementBar />
            <Header navigation={cmsSettings.header} />
            <main className="flex-1 w-full">{children}</main>
            <Footer footerLinks={cmsSettings.footer} />
            <FloatingWhatsApp />
          </StoreProvider>
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
