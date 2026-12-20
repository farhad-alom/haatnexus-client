import { CheckoutPage } from "@/components/checkout/CheckoutPage"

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
