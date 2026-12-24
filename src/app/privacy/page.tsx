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
      "Jab aap website par form bharte hain ya humse contact karte hain, toh hum naam, email, phone aur message collect karte hain.",
      "Contact form mein agar aap photo attach karte hain, toh woh bhi enquiry ke saath save hoti hai.",
    ],
  },
  {
    icon: Lock,
    title: "How We Use Your Information",
    body: [
      "Aapki information sirf order process karne, query ka jawab dene aur service dene ke liye use hoti hai.",
      "Kisi third party ko apni marzi se share nahi kiya jata.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Data Security",
    body: [
      "Message aur photo mein sirf enquiry ke liye zaroori details bhejein.",
      "OTP, password ya card details share na karein.",
    ],
  },
  {
    icon: Mail,
    title: "Your Rights",
    body: [
      "Aap apni personal information dekhne ya update karne ka right rakhte hain.",
      "Koi data remove karna ya uski permission lena chahte hain toh humse contact karein.",
    ],
  },
];

export default function PrivacyPage() {
  return <PolicyPage title="Privacy Policy" intro="Jaaniye ki enquiry bhejne par kaunsi information save hoti hai aur correction ke liye kaise contact karein." items={POLICY_ITEMS} revision="2026-12-24" />
}
