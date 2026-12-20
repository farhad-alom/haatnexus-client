import { Suspense } from "react"
import {
  ListingsBrowser,
  ListingsPageSkeleton,
} from "@/components/catalog/ListingsBrowser"

// URL filter-সহ public listings page দেখানো হয়।
export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsPageSkeleton />}>
      <ListingsBrowser />
    </Suspense>
  )
}
