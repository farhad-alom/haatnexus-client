import { BuyerOrderDetails } from "@/components/dashboard/buyer/BuyerOrderDetails"

export default async function BuyerOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <BuyerOrderDetails orderId={id} />
}
