import React from "react";
import type { Metadata } from "next";
import GuideArticleView from "@/components/guide/GuideArticleView";
import guideData from "@/data/jewellery-guide.json";
import { pageMetadata } from "@/lib/seo";

const article = guideData.articles["gold-hallmark-guide"];

export const metadata: Metadata = pageMetadata({
  title: article.title,
  description: article.metaDescription,
  path: "/jewellery-guide/gold-hallmark-guide",
  imageAlt: "BIS hallmark and HUID guide - how to verify gold purity",
  keywords: article.keywords,
  type: "article",
});

export default function GoldHallmarkGuidePage() {
  return (
    <GuideArticleView
      article={article}
      path="/jewellery-guide/gold-hallmark-guide"
    />
  );
}
