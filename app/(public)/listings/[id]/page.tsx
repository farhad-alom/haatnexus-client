import { ListingDetails } from "@/components/catalog/ListingDetails"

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
