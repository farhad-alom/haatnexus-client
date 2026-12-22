import { AdminSellers } from "@/components/dashboard/admin/AdminSellers"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Manage Sellers",
  "Review seller applications and manage approved HaatNexus sellers."
)

export default function AdminSellersPage() {
  return <AdminSellers />
}
