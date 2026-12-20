import { Suspense } from "react"
import {
  ListingsBrowser,
  ListingsPageSkeleton,
} from "@/components/catalog/ListingsBrowser"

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
