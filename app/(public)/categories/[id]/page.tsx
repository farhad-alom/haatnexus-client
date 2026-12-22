import { Suspense } from "react"
import {
  ListingsBrowser,
  ListingsPageSkeleton,
} from "@/components/catalog/ListingsBrowser"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Category Listings",
  "Browse available listings in this HaatNexus marketplace category."
)

interface CategoryListingsPageProps {
  params: Promise<{ id: string }>
}

// category id দিয়ে URL-driven listing results দেখানো হয়।
export default async function CategoryListingsPage({
  params,
}: CategoryListingsPageProps) {
  const { id } = await params

  return (
    <Suspense fallback={<ListingsPageSkeleton />}>
      <ListingsBrowser categoryId={id} />
    </Suspense>
  )
}
