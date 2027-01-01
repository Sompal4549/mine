import React, { Suspense } from "react";
import type { Metadata } from "next";
import TryOnStudio from "@/components/store/TryOnStudio";

export const metadata: Metadata = {
  title: "Virtual Jewellery Try-On",
  description: "Upload your photo and try on Shri Swami Jewellers gold necklaces, earrings, rings, mangalsutra, and bridal sets interactively.",
};

export default function TryOnPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fbf6ee] py-20 text-center text-sm text-[#7a5b4e]">Loading Try-On Studio...</div>}>
      <TryOnStudio />
    </Suspense>
  );
}
