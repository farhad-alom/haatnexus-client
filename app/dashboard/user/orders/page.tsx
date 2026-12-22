import { BuyerOrders } from "@/components/dashboard/buyer/BuyerOrders"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "My Orders",
  "Track your HaatNexus orders, payment status, and delivery progress."
)

export default function BuyerOrdersPage() {
  return <BuyerOrders />
}
