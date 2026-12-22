import { ListingForm } from "@/components/dashboard/seller/ListingForm"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Create Listing",
  "Add a pre-owned item to your HaatNexus seller storefront."
)

// নতুন listing তৈরির form দেখানো হয়।
export default function CreateListingPage() {
  return <ListingForm mode="create" />
}
