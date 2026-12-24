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
      "Yeh terms and conditions Shri Swami Jewellers ki website aur services par laagu hote hain.",
      "Website use karne ya order dene se pehle yeh sab policies dhyan se padh lein.",
      "Order place karke aap in terms se agree karte hain.",
    ],
  },
  {
    icon: FileText,
    title: "Orders & Customisation",
    body: [
      "Sab orders confirmation ke baad process kiye jaate hain.",
      "Custom design orders ke liye advance payment laga ho sakti hai jo non-refundable hai.",
      "Design approval ke baad koi change possible nahi hota agar karigari shuru ho chuki ho.",
    ],
  },
  {
    icon: Award,
    title: "Pricing & Payments",
    body: [
      "Dikhai gayi prices estimated hain aur final bill gold rate ke hisaab se bana hota hai.",
      "Payment cash, UPI, card ya bank transfer dwara kiye ja sakte hain.",
      "Taxes aur making charges alag se lagu honge.",
    ],
  },
  {
    icon: RefreshCw,
    title: "Repair & Restoration",
    body: [
      "Repair aur restoration services ka timeframe damage ke hisaab se alag hota hai.",
      "Old jewellery jo repair ke liye di jaati hai, uski zimmedari customer ki hoti hai delivery tak.",
      "Repair ke baad gahne ki quality guarantee di jaati hai.",
    ],
  },
];

export default function TermsPage() {
  return <PolicyPage title="Terms & Conditions" intro="Order confirmation, design approval, pricing aur repair ki terms yahan padhein." items={POLICY_ITEMS}  />
}
