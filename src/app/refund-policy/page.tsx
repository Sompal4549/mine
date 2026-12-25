import PolicyPage from "@/components/common/PolicyPage";
import { RotateCcw, Wallet, ArrowLeft, CheckCircle } from "lucide-react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Refund & Exchange Policy",
  description:
    "Shri Swami Jewellers refund and exchange policy for jewellery purchases, custom orders, and repair services. Know our return and cancellation rules.",
  path: "/refund-policy",
  imageAlt: "Shri Swami Jewellers refund and exchange policy",
  keywords: [
    "jewellery refund policy",
    "gold jewellery exchange policy",
    "custom order cancellation",
    "jewellery return policy India",
  ],
});

const POLICY_ITEMS = [
  {
    icon: RotateCcw,
    title: "Refund Policy",
    body: [
      "Refunds for standard ready-made jewellery may be available within 7 days, subject to item condition and approval.",
      "A refund is processed against the delivery note or original order confirmation.",
      "A change in the gold rate is not, by itself, a refund reason.",
    ],
  },
  {
    icon: Wallet,
    title: "Custom Orders",
    body: [
      "Customised and personalised orders may be non-refundable because they are made to a specific design.",
      "The design process may begin after the advance payment is received.",
      "An advance refund may be possible only if cancellation is accepted before manufacturing begins.",
    ],
  },
  {
    icon: ArrowLeft,
    title: "Exchange",
    body: [
      "Exchange may be available for ready-made items when a size or design change is requested.",
      "The item must be in its original condition and the serial number must be available.",
      "Any exchange price difference or service cost will be explained before approval.",
    ],
  },
  {
    icon: CheckCircle,
    title: "Repair Services",
    body: [
      "Jewellery submitted for repair is not eligible for a product refund.",
      "The applicable quality assurance for repair and restoration will be explained before work begins.",
      "If a repair concern occurs, please contact us for an inspection and resolution.",
    ],
  },
];

export default function RefundPolicyPage() {
  return <PolicyPage title="Refund & Exchange Policy" intro="Review the conditions for ready-made jewellery, custom orders, exchanges and repairs." items={POLICY_ITEMS} compare />
}
