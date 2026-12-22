import { BuyerOrderDetails } from "@/components/dashboard/buyer/BuyerOrderDetails"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Order Details",
  "Review your order summary, delivery timeline, and payment details."
)

export default async function BuyerOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <BuyerOrderDetails orderId={id} />
}
