import { BuyerOrderDetails } from "@/components/dashboard/buyer/BuyerOrderDetails"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Purchase Details",
  "Review purchase status, delivery updates, and payment details."
)

export default async function SellerPurchaseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <BuyerOrderDetails
      orderId={id}
      ordersPath="/dashboard/seller/purchases"
    />
  )
}
