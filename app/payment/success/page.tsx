import { PaymentResult } from "@/components/checkout/PaymentResult"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Payment Confirmation",
  "Review your HaatNexus payment and order confirmation."
)

interface PaymentSuccessPageProps {
  searchParams: Promise<{ orderId?: string | string[] }>
}

// callback-এর order id দিয়ে verified success state খোঁজা হয়।
export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const { orderId } = await searchParams
  return (
    <PaymentResult
      mode="success"
      orderId={typeof orderId === "string" ? orderId : ""}
    />
  )
}
