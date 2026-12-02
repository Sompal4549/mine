import { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import LiveMetalRatesView from "@/components/live-metal-rates/LiveMetalRatesView"

export const metadata: Metadata = pageMetadata({
  title: "Live Metal Rates | Gold, Silver, Platinum Prices in INR",
  description: "Real-time indicative gold, silver, platinum and palladium prices in INR. Live spot rates updated every 30 seconds with purity breakdown. Shri Swami Jewellers.",
  path: "/live-metal-rates",
  keywords: ["live gold rate today", "silver price India", "platinum rate INR", "gold price per gram", "metal rates live"],
})

export default function LiveMetalRatesPage() {
  return <LiveMetalRatesView />
}