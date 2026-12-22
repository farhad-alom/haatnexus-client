import { SellerApplicationFlow } from "@/components/dashboard/SellerApplicationFlow";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata(
  "Seller Application",
  "Apply to become a verified seller in the HaatNexus marketplace."
);

// ক্রেতার seller আবেদন ও আবেদনের অবস্থা দেখানো হয়।
export default function BecomeSellerPage() {
  return <SellerApplicationFlow mode="buyer" />;
}
