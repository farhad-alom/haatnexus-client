import { BuyerReviews } from "@/components/dashboard/buyer/BuyerReviews"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "My Reviews",
  "View your HaatNexus reviews and rate completed purchases."
)

export default function BuyerReviewsPage() {
  return <BuyerReviews />
}
