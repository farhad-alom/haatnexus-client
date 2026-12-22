import { SellerOverview } from "@/components/dashboard/seller/SellerOverview"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Seller Dashboard",
  "Review your HaatNexus seller activity, listings, and sales."
)

export default function SellerDashboardOverviewPage() {
  return <SellerOverview />
}
