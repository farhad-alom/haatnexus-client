import { SellerListingsTable } from "@/components/dashboard/seller/SellerListingsTable"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "My Listings",
  "Manage your HaatNexus listings and review their moderation status."
)

// seller-এর listing management page দেখানো হয়।
export default function SellerListingsPage() {
  return <SellerListingsTable />
}
