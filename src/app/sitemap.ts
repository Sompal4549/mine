import { MetadataRoute } from "next";
import galleryData from "@/data/gallery.json";
import { SITE_URL } from "@/lib/seo";
import { listCmsPages } from "@/lib/cms";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const audiences = ["women", "men", "girls", "children"];
  const collectionRoutes = audiences.flatMap((audience) =>
    ["all", ...galleryData.categories.map((category) => category.id).filter((id) => id !== "all")].map(
      (category) => `/collections/${audience}/${category}`,
    ),
  );

  const cmsPages = await listCmsPages();
  const routes = [
    "",
    "/about",
    "/services",
    "/services/custom-jewellery-design",
    "/services/jewellery-repair",
    "/services/jewellery-customization",
    "/services/jewellery-making",
    "/gallery",
    "/contact",
    "/collections",
    "/doorstep-service",
    "/partners",
    "/testimonials",
    "/faqs",
    "/jewellery-care",
    "/jewellery-guide",
    "/jewellery-guide/gold-purity-guide",
    "/jewellery-guide/gold-hallmark-guide",
    "/jewellery-guide/diamond-guide",
    "/trust-centre",
    "/calculators",
    "/live-metal-rates",
    "/terms",
    "/privacy",
    "/refund-policy",
    ...collectionRoutes,
    ...cmsPages.filter((page) => page.status === "published").map((page) => `/${page.slug}`),
  ];

  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route.startsWith("/services") ? 0.9 : 0.8,
  }));
}

