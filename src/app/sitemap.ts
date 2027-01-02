import { MetadataRoute } from "next";
import galleryData from "@/data/gallery.json";
import { SITE_URL } from "@/lib/seo";
import { listCmsPages } from "@/lib/cms";

function hasCollectionItems(audience: string, category: string): boolean {
  return galleryData.items.some((item) => {
    const tags = item.tags ?? [];
    const audMatch =
      audience === "men"
        ? tags.includes("mens")
        : audience === "girls"
          ? tags.includes("girls")
          : audience === "children"
            ? tags.includes("children") || tags.includes("kids")
            : tags.includes("women") || !tags.some((t) => ["mens", "girls", "children", "kids"].includes(t));
    if (!audMatch) return false;
    return category === "all" || tags.includes(category) || item.category === category;
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const audiences = ["women", "men", "girls", "children"];
  const collectionRoutes = audiences.flatMap((audience) =>
    ["all", ...galleryData.categories.map((category) => category.id).filter((id) => id !== "all")]
      .filter((category) => hasCollectionItems(audience, category))
      .map((category) => `/collections/${audience}/${category}`),
  );
  const productRoutes = galleryData.items.map((item) => `/product/${item.id}`);

  let cmsSlugs: string[] = [];
  try {
    const cmsPages = await listCmsPages();
    cmsSlugs = cmsPages.filter((page) => page.status === "published").map((page) => `/${page.slug}`);
  } catch {
    cmsSlugs = [];
  }

  const routes = [
    "",
    "/about",
    "/services",
    "/services/custom-jewellery-design",
    "/services/jewellery-repair",
    "/services/jewellery-customization",
    "/services/jewellery-making",
    "/siwan-utensils",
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
    ...productRoutes,
    ...cmsSlugs,
  ];

  const lastModified = new Date();
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: route === "" || route === "/live-metal-rates" ? "daily" : "weekly",
    priority:
      route === ""
        ? 1.0
        : route.startsWith("/product/") || route.startsWith("/services")
          ? 0.9
          : 0.8,
  }));
}

