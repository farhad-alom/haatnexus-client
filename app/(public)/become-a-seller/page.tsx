import type { Metadata } from "next";
import { BecomeSellerLanding } from "@/components/seller/BecomeSellerLanding";

export const metadata: Metadata = {
  title: "Become a Seller — HaatNexus",
  description:
    "Apply to become a verified HaatNexus seller and share pre-owned goods with your community.",
};

// বিক্রেতা হওয়ার প্রক্রিয়া ও আবেদন পেজের লিংক দেখানো হয়।
export default function BecomeASellerPage() {
  return <BecomeSellerLanding />;
}
