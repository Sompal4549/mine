import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "SSJ Gold",
    description:
      "Shri Swami Jewellers — Legacy of trust and fine Indian gold, silver & bridal jewellery since 1966 across Delhi NCR, Chhapra & Siwan.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6ee",
    theme_color: "#590f1e",
    icons: [
      {
        src: "/shri-swami-gold-logo.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/brand-mark-logo.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}
