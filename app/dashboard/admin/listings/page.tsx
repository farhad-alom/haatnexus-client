import { AdminListings } from "@/components/dashboard/admin/AdminListings"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Manage Listings",
  "Review and moderate marketplace listings on HaatNexus."
)

// admin listing moderation page দেখানো হয়।
export default function AdminListingsPage() {
  return <AdminListings />
}
