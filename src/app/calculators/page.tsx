import { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import CalculatorsView from "@/components/calculators/CalculatorsView"

export const metadata: Metadata = pageMetadata({
  title: "Price Calculators — Gold, Silver, Platinum & Jewellery",
  description: "Free gold price calculator, silver & platinum jewellery price calculator, wedding jewellery budget planner and gold purity converter with gold and silver benchmarks and indicative platinum estimates.",
  path: "/calculators",
  keywords: ["gold price calculator", "silver price calculator", "platinum price calculator", "jewellery price calculator", "wedding jewellery budget", "gold purity converter", "IBJA rate calculator"],
})

export default function PriceCalculatorsPage() {
  return <CalculatorsView />
}
