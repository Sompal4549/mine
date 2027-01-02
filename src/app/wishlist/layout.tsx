import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Wishlist",
  description: "View your saved Shri Swami Jewellers designs with live gold and silver rate pricing.",
  robots: { index: false, follow: false },
};

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
