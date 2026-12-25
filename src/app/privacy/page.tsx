import PolicyPage from "@/components/common/PolicyPage";
import { Lock, ShieldCheck, Eye, Mail } from "lucide-react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "Shri Swami Jewellers privacy policy covering how we collect, use, and protect your personal data when you use our website or contact us.",
  path: "/privacy",
  imageAlt: "Shri Swami Jewellers privacy policy",
  keywords: [
    "privacy policy jeweller",
    "personal data protection India",
    "cookies policy jewellery store",
    "Shri Swami Jewellers privacy",
  ],
});

const POLICY_ITEMS = [
  {
    icon: Eye,
    title: "Information We Collect",
    body: [
      "When you submit a form or contact us, we collect your name, email, phone number and message.",
      "If you attach a photo through the contact form, it is saved with your enquiry.",
    ],
  },
  {
    icon: Lock,
    title: "How We Use Your Information",
    body: [
      "Your information is used only to process an order, answer your query or provide a requested service.",
      "We do not share it with third parties without a valid business or legal reason.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Data Security",
    body: [
      "Please share only the details and photos needed for your enquiry.",
      "OTP, password ya card details share na karein.",
    ],
  },
  {
    icon: Mail,
    title: "Your Rights",
    body: [
      "You may ask to review or update your personal information.",
      "Contact us if you want to request data removal or withdraw permission where applicable.",
    ],
  },
];

export default function PrivacyPage() {
  return <PolicyPage title="Privacy Policy" intro="Learn what information is saved when you send an enquiry and how to request a correction." items={POLICY_ITEMS} revision="2026-12-24" />
}
