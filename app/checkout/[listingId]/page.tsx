import { CheckoutPage } from "@/components/checkout/CheckoutPage"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Checkout",
  "Review your order and complete secure checkout on HaatNexus."
)

interface CheckoutRouteProps {
  params: Promise<{ listingId: string }>
}

// URL-এর listing id দিয়ে private checkout page দেখানো হয়।
export default async function CheckoutRoutePage({
  params,
}: CheckoutRouteProps) {
  const { listingId } = await params
  return <CheckoutPage key={listingId} listingId={listingId} />
}
