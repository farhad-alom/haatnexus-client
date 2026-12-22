import { Suspense } from "react"
import {
  ListingsBrowser,
  ListingsPageSkeleton,
} from "@/components/catalog/ListingsBrowser"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Browse Listings",
  "Find verified pre-owned goods from trusted local HaatNexus sellers."
)

// URL filter-সহ public listings page দেখানো হয়।
export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsPageSkeleton />}>
      <ListingsBrowser />
    </Suspense>
  )
}
