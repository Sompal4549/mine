import type { Metadata } from "next";
import CheckoutClient from "@/components/store/CheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Complete your Shri Swami Jewellers order with live IBJA metal rate pricing, GST breakdown, and insured dispatch.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
