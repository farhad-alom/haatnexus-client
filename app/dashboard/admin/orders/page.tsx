import { AdminOrders } from "@/components/dashboard/admin/AdminOrders"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Manage Orders",
  "Review HaatNexus orders, shipping progress, and refunds."
)

export default function AdminOrdersPage() {
  return <AdminOrders />
}
