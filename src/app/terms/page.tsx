import PolicyPage from "@/components/common/PolicyPage";
import { FileText, ShieldCheck, Award, RefreshCw } from "lucide-react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "Shri Swami Jewellers terms and conditions governing purchases, custom orders, repairs, and website use. Read our policies before placing an order.",
  path: "/terms",
  imageAlt: "Shri Swami Jewellers terms and conditions",
  keywords: [
    "jewellery terms and conditions",
    "custom order policy India",
    "jewellery repair terms",
    "Shri Swami Jewellers policies",
  ],
});

const POLICY_ITEMS = [
  {
    icon: ShieldCheck,
    title: "General Terms",
    body: [
      "These terms and conditions apply to the Shri Swami Jewellers website and services.",
      "Please read these policies before using the website or placing an order.",
      "By placing an order, you agree to these terms.",
    ],
  },
  {
    icon: FileText,
    title: "Orders & Customisation",
    body: [
      "All orders are processed after confirmation.",
      "Custom design orders may require a non-refundable advance payment.",
      "Changes may not be possible after design approval if craftsmanship has started.",
    ],
  },
  {
    icon: Award,
    title: "Pricing & Payments",
    body: [
      "Displayed prices are estimates; the final bill is based on the applicable gold rate.",
      "Payments may be made by cash, UPI, card or bank transfer.",
      "Taxes and making charges will be added separately where applicable.",
    ],
  },
  {
    icon: RefreshCw,
    title: "Repair & Restoration",
    body: [
      "The timeframe for repair and restoration depends on the condition of the item.",
      "Jewellery submitted for repair remains the customer's responsibility until delivery.",
      "The applicable quality assurance for a repair will be explained at the time of service.",
    ],
  },
];

export default function TermsPage() {
  return <PolicyPage title="Terms & Conditions" intro="Read the terms for order confirmation, design approval, pricing and repair services." items={POLICY_ITEMS}  />
}
