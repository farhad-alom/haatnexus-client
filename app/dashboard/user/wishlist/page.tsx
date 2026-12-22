import { BuyerWishlist } from "@/components/dashboard/buyer/BuyerWishlist"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Wishlist",
  "View the marketplace listings you have saved on HaatNexus."
)

export default function BuyerWishlistPage() {
  return <BuyerWishlist />
}
