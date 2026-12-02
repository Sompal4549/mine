import React from "react";
import type { Metadata } from "next";
import GuideArticleView from "@/components/guide/GuideArticleView";
import guideData from "@/data/jewellery-guide.json";
import { pageMetadata } from "@/lib/seo";

const article = guideData.articles["diamond-guide"];

export const metadata: Metadata = pageMetadata({
  title: article.title,
  description: article.metaDescription,
  path: "/jewellery-guide/diamond-guide",
  imageAlt: "Diamond guide - the 4Cs, certification and buying advice",
  keywords: article.keywords,
  type: "article",
});

export default function DiamondGuidePage() {
  return (
    <GuideArticleView
      article={article}
      path="/jewellery-guide/diamond-guide"
    />
  );
}
