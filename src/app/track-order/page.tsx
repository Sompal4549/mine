import React, { Suspense } from "react";
import type { Metadata } from "next";
import TrackOrderClient from "@/components/store/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Check real-time crafting, hallmarking, and insured dispatch status for your Shri Swami Jewellers order.",
  robots: { index: false, follow: false },
};

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf6ee] py-20 text-center text-sm text-[#7a5b4e]">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
