import { BuyerOrders } from "@/components/dashboard/buyer/BuyerOrders"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "My Purchases",
  "Track your HaatNexus purchases and order history."
)

export default function SellerPurchasesPage() {
  return <BuyerOrders ordersPath="/dashboard/seller/purchases" />
}
