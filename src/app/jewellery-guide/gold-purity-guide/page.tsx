import React from "react";
import type { Metadata } from "next";
import GuideArticleView from "@/components/guide/GuideArticleView";
import guideData from "@/data/jewellery-guide.json";
import { pageMetadata } from "@/lib/seo";

const article = guideData.articles["gold-purity-guide"];

export const metadata: Metadata = pageMetadata({
  title: article.title,
  description: article.metaDescription,
  path: "/jewellery-guide/gold-purity-guide",
  imageAlt: "Gold purity guide - 24K, 22K, 18K and 14K gold explained",
  keywords: article.keywords,
  type: "article",
});

export default function GoldPurityGuidePage() {
  return (
    <GuideArticleView
      article={article}
      path="/jewellery-guide/gold-purity-guide"
    />
  );
}
