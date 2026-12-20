import { BuyerOrderDetails } from "@/components/dashboard/buyer/BuyerOrderDetails"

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
