import siteData from "@/data/site.json";
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/seo";

const OPENING_HOURS = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  opens: "10:00",
  closes: "20:00",
};

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "JewelryStore"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: "Shri Swami Jewellers",
      url: SITE_URL,
      logo: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      description:
        "Heritage jewellery house since 1966 founded by Shri Swamy Nath Sah. Custom jewellery design, repair, restoration and urgent doorstep service across Delhi NCR, Chhapra and Siwan.",
      foundingDate: String(siteData.foundingYear),
      founder: {
        "@type": "Person",
        name: siteData.founder,
      },
      slogan: siteData.tagline,
      telephone: siteData.phone,
      areaServed: siteData.regions.map((r) => ({
        "@type": "City",
        name: r.name,
      })),
      sameAs: Object.values(siteData.socials).filter((v) =>
        v.startsWith("http"),
      ),
      openingHoursSpecification: [OPENING_HOURS],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/gallery?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export function faqJsonLd(
  faqs: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function breadcrumbJsonLd(
  items: { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}

export function serviceJsonLd(data: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  areaServed?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: data.name,
    description: data.description,
    serviceType: data.serviceType,
    provider: {
      "@id": `${SITE_URL}/#organization`,
    },
    areaServed: (data.areaServed ?? ["Delhi NCR", "Chhapra", "Siwan"]).map((name) => ({
      "@type": "AdministrativeArea",
      name,
    })),
    url: `${SITE_URL}${data.path}`,
  };
}
