import { ListingDetails } from "@/components/catalog/ListingDetails"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Listing Details",
  "View item details, condition, price, and seller information on HaatNexus."
)

interface ListingDetailsPageProps {
  params: Promise<{ id: string }>
}

// URL-এর listing id দিয়ে details page দেখানো হয়।
export default async function ListingDetailsPage({
  params,
}: ListingDetailsPageProps) {
  const { id } = await params
  return <ListingDetails key={id} listingId={id} />
}
