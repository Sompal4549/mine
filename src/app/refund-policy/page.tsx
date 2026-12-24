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
      "Standard ready-made jewellery par 7 din ke andar refund ka option ho sakta hai.",
      "Refund delivery note ya original order confirmation ke saath process hota hai.",
      "Gold rate ka difference refund ke liye common reason hai.",
    ],
  },
  {
    icon: Wallet,
    title: "Custom Orders",
    body: [
      "Customised aur personalised orders non-refundable ho sakte hain kyunki unki design unique hoti hai.",
      "Advance payment lete hi design process shuru ho jata hai.",
      "Advance ka refund sirf manufacturing se pehle cancel karenge tabhi possible.",
    ],
  },
  {
    icon: ArrowLeft,
    title: "Exchange",
    body: [
      "Exchange ready-made items par possible hai agar size ya design change ho.",
      "Exchange ke liye original condition aur serial number zaroori hai.",
      "Exchange cost refund ke differences par lagu ho sakti hai.",
    ],
  },
  {
    icon: CheckCircle,
    title: "Repair Services",
    body: [
      "Repair ke liye di gayi jewellery ka refund nahi hota.",
      "Repair aur restore ki quality guarantee di jaati hai.",
      "Koi bhi repair failure ho toh repair cost refund honi chahiye.",
    ],
  },
];

export default function RefundPolicyPage() {
  return <PolicyPage title="Refund & Exchange Policy" intro="Ready-made jewellery, custom orders, exchange aur repairs ki conditions compare karein." items={POLICY_ITEMS} compare />
}
