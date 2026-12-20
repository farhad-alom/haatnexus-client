"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ListingCard } from "@/components/catalog/ListingCard"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { EmptyState } from "@/components/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getPublicCategories } from "@/lib/public-catalog-api"
import {
  getWishlistListings,
  toggleWishlistListing,
  type WishlistListing,
} from "@/lib/buyer-dashboard-api"

// user-এর saved active listings দেখানো এবং সরানো হয়।
export function BuyerWishlist() {
  const [listings, setListings] = useState<WishlistListing[] | null>(null)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  const reload = useCallback(async () => {
    try {
      const [result, categories] = await Promise.all([
        getWishlistListings(),
        getPublicCategories(),
      ])
      const categoryById = new Map(categories.map((category) => [category._id, category]))
      const enriched = result.map((listing) => ({
        ...listing,
        category: categoryById.get(listing.categoryId) || null,
      }))
      setError("")
      setListings(enriched)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load wishlist.")
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void reload()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [reload, retry])

  async function handleRemove(id: string) {
    try {
      await toggleWishlistListing(id, true)
      setListings((current) => current?.filter((listing) => listing._id !== id) || [])
      toast.success("Listing removed from wishlist.")
    } catch (removeError) {
      toast.error(removeError instanceof Error ? removeError.message : "Could not remove listing.")
    }
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader title="Saved Listings" description="Keep track of pre-owned pieces you are considering before they sell." />
      {error ? (
        <ErrorMessage title="Could not load your wishlist" message={error} onRetry={() => setRetry((value) => value + 1)} />
      ) : listings === null ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="aspect-[3/4] rounded-xl" />)}
        </div>
      ) : listings.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((item) => (
            <ListingCard
              key={item._id}
              listing={{
                ...item,
                seller: null,
              }}
              onRemove={() => void handleRemove(item._id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save listings you like and they will be collected here."
          action={<Button nativeButton={false} render={<Link href="/listings" />}>Browse listings</Button>}
        />
      )}
    </div>
  )
}
