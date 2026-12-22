import { PaymentResult } from "@/components/checkout/PaymentResult"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Payment Update",
  "Review the latest status of your HaatNexus payment."
)

interface PaymentCancelPageProps {
  searchParams: Promise<{ orderId?: string | string[] }>
}

// callback-এর order id দিয়ে verified cancel state খোঁজা হয়।
export default async function PaymentCancelPage({
  searchParams,
}: PaymentCancelPageProps) {
  const { orderId } = await searchParams
  return (
    <PaymentResult
      mode="cancel"
      orderId={typeof orderId === "string" ? orderId : ""}
    />
  )
}
