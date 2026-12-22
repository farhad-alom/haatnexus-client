import { AdminReviews } from "@/components/dashboard/admin/AdminReviews"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Manage Reviews",
  "Review marketplace feedback and moderate reported HaatNexus reviews."
)

export default function AdminReviewsPage() {
  return <AdminReviews />
}
