"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Eye,
  Heart,
  ImageOff,
  MapPin,
  MessageSquareText,
  PackageSearch,
  RefreshCw,
  ShoppingBag,
} from "lucide-react"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { ListingCard } from "@/components/catalog/ListingCard"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { EmptyState } from "@/components/shared/EmptyState"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { getListingApiToken } from "@/lib/listing-api"
import {
  getPublicListingDetails,
  getPublicListings,
  type CatalogCondition,
  type CatalogListingStatus,
  type PublicListingDetails,
  type PublicListingsPage,
} from "@/lib/public-catalog-api"

interface ListingDetailsProps {
  listingId: string
}

interface ListingViewer {
  id: string
  name?: string | null
  image?: string | null
  role?: string | null
  sellerStatus?: string | null
}

interface ListingResult {
  requestKey: string
  listing: PublicListingDetails | null
  error?: string
}

// শর্ত অনুযায়ী condition badge-এর label দেখানো হয়।
function getConditionLabel(condition: CatalogCondition): string {
  if (condition === "like-new") {
    return "Like New"
  }
  if (condition === "refurbished") {
    return "Refurbished"
  }
  return condition[0].toUpperCase() + condition.slice(1)
}

// listing status-কে সংক্ষিপ্ত badge label-এ রূপান্তর করা হয়।
function getStatusLabel(status: CatalogListingStatus): string {
  if (status === "pending") {
    return "Pending review"
  }
  if (status === "approved") {
    return "Approved"
  }
  if (status === "rejected") {
    return "Rejected"
  }
  if (status === "sold") {
    return "Sold"
  }
  return "Active"
}

// seller নাম থেকে avatar fallback initials তৈরি করা হয়।
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return "HN"
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase()
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase()
}

// বিস্তারিত তথ্য আসার আগে পেজের মূল বিন্যাস skeleton দিয়ে দেখানো হয়।
export function ListingDetailsSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-6 lg:space-y-8" aria-busy="true">
        <Skeleton className="h-4 w-full max-w-lg" />
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <Skeleton className="aspect-[4/3] w-full rounded-xl" />
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="aspect-[4/3] w-full" />
                ))}
              </div>
            </div>
            <Card>
              <CardHeader>
                <Skeleton className="h-7 w-48" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardContent className="space-y-5 p-5 sm:p-6">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-10 w-36" />
                <Skeleton className="h-11 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                <Skeleton className="size-14 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-44" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}

// একই category-র অন্য active listing-গুলো API থেকে দেখানো হয়।
function RelatedListings({
  categoryId,
  currentListingId,
}: {
  categoryId: string
  currentListingId: string
}) {
  const [result, setResult] = useState<{
    requestKey: string
    page?: PublicListingsPage
    error?: string
  } | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const requestKey = JSON.stringify([categoryId, currentListingId, retryCount])
  const currentResult = result?.requestKey === requestKey ? result : null
  const isLoading = !currentResult
  const error = currentResult?.error || ""
  const listings = (currentResult?.page?.items || [])
    .filter((listing) => listing._id !== currentListingId)
    .slice(0, 3)

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({
      category: categoryId,
      limit: "4",
      sort: "newest",
    })

    async function loadRelatedListings() {
      try {
        const page = await getPublicListings(query, controller.signal)
        if (!controller.signal.aborted) {
          setResult({ requestKey, page })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setResult({
            requestKey,
            error:
              requestError instanceof Error
                ? requestError.message
                : "Could not load related listings.",
          })
        }
      }
    }

    void loadRelatedListings()
    return () => controller.abort()
  }, [categoryId, requestKey])

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="size-4" />
        <AlertTitle>Could not load related listings</AlertTitle>
        <AlertDescription className="flex flex-wrap items-center gap-3">
          <span>{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <section aria-labelledby="related-listings-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="related-listings-title"
          className="font-heading text-xl font-semibold sm:text-2xl"
        >
          Related Listings
        </h2>
        <Button
          nativeButton={false}
          variant="link"
          render={
            <Link
              href={`/listings?category=${encodeURIComponent(categoryId)}`}
            />
          }
          className="h-auto gap-2 px-0"
        >
          View all <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Card key={index} className="overflow-hidden p-0">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <CardContent className="space-y-3 p-5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : listings.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={PackageSearch}
          title="No similar listings yet"
          description="Check back later for more items in this category."
        />
      )}
    </section>
  )
}

// active listing, seller-নিজের listing, এবং sold state অনুযায়ী action দেখানো হয়।
function ListingPurchaseActions({
  listing,
  isOwner,
  viewer,
}: {
  listing: PublicListingDetails
  isOwner: boolean
  viewer?: ListingViewer
}) {
  if (listing.status === "sold") {
    return (
      <Alert>
        <PackageSearch className="size-4" />
        <AlertTitle>This item has been sold</AlertTitle>
        <AlertDescription>
          Another buyer has already purchased this listing.
        </AlertDescription>
      </Alert>
    )
  }

  if (isOwner) {
    return (
      <div className="space-y-3">
        <Alert>
          <AlertTitle>You are viewing your own listing</AlertTitle>
          <AlertDescription>
            Buy Now is unavailable for your own item.
          </AlertDescription>
        </Alert>
        {viewer?.role === "seller" && viewer.sellerStatus === "approved" ? (
          <Button
            nativeButton={false}
            render={
              <Link
                href={`/dashboard/seller/listings/${encodeURIComponent(listing._id)}/edit`}
              />
            }
            className="w-full"
          >
            Manage Listing
          </Button>
        ) : null}
      </div>
    )
  }

  if (listing.status !== "active") {
    return (
      <Alert>
        <AlertTitle>Listing unavailable</AlertTitle>
        <AlertDescription>
          This listing is not available for purchase right now.
        </AlertDescription>
      </Alert>
    )
  }

  if (!viewer) {
    const checkoutPath = `/checkout/${encodeURIComponent(listing._id)}`
    return (
      <Button
        nativeButton={false}
        render={
          <Link
            href={`/login?callbackURL=${encodeURIComponent(checkoutPath)}`}
          />
        }
        className="w-full"
      >
        Login to buy
      </Button>
    )
  }

  return (
    <Button
      nativeButton={false}
      render={<Link href={`/checkout/${encodeURIComponent(listing._id)}`} />}
      className="w-full"
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      Buy Now
    </Button>
  )
}

// listing detail-এর seller review অংশটি Phase 26-এর জন্য খালি রাখা হয়।
function SellerReviewsPlaceholder() {
  return (
    <Card id="seller-reviews">
      <CardHeader>
        <CardTitle>Seller Reviews</CardTitle>
        <CardDescription>
          Verified feedback from buyers will appear here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-5 py-10 text-center">
          <MessageSquareText
            className="size-6 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="text-sm text-muted-foreground">
            Seller reviews are coming in a later update.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

// seller profile-এর আসল session/API তথ্য card-এ দেখানো হয়।
function SellerInformation({ listing }: { listing: PublicListingDetails }) {
  const sellerName = listing.seller?.name || "Seller information unavailable"

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>Seller Information</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-4">
        <Avatar size="lg">
          {listing.seller?.image ? (
            <AvatarImage src={listing.seller.image} alt={sellerName} />
          ) : null}
          <AvatarFallback>{getInitials(sellerName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 space-y-1">
          <p className="truncate font-medium">{sellerName}</p>
          <p className="truncate text-sm text-muted-foreground">
            {listing.seller?.businessName || "Individual seller"}
          </p>
        </div>
      </CardContent>
      <CardContent className="pt-4">
        <Button
          nativeButton={false}
          variant="outline"
          render={<a href="#seller-reviews" />}
          className="w-full"
        >
          View Seller Reviews
        </Button>
      </CardContent>
    </Card>
  )
}

// listing id দিয়ে API থেকে বর্তমান listing details আনা হয়।
export function ListingDetails({ listingId }: ListingDetailsProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const viewer = session?.user as ListingViewer | undefined
  const viewerId = viewer?.id || ""
  const [result, setResult] = useState<ListingResult | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const requestKey = JSON.stringify([listingId, viewerId, retryCount])
  const currentResult = result?.requestKey === requestKey ? result : null

  useEffect(() => {
    if (sessionPending) {
      return
    }

    const controller = new AbortController()

    async function loadListing() {
      try {
        const token = viewerId ? await getListingApiToken() : undefined
        const listing = await getPublicListingDetails(
          listingId,
          token,
          controller.signal
        )
        if (!controller.signal.aborted) {
          setResult({ requestKey, listing })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setResult({
            requestKey,
            listing: null,
            error:
              requestError instanceof Error
                ? requestError.message
                : "Could not load this listing.",
          })
        }
      }
    }

    void loadListing()
    return () => controller.abort()
  }, [listingId, requestKey, sessionPending, viewerId])

  if (sessionPending || !currentResult) {
    return <ListingDetailsSkeleton />
  }

  if (currentResult.error) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Could not load listing</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>{currentResult.error}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </main>
    )
  }

  const listing = currentResult.listing
  if (!listing) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={ImageOff}
          title="Listing not found"
          description="This listing may have been removed or is no longer available."
          action={
            <Button nativeButton={false} render={<Link href="/listings" />}>
              Browse Listings
            </Button>
          }
        />
      </main>
    )
  }

  const isOwner = listing.sellerId === viewerId
  const formattedPrice = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(listing.price)

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-6 lg:space-y-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRight aria-hidden="true" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/listings" />}>
                Browse Listings
              </BreadcrumbLink>
            </BreadcrumbItem>
            {listing.category ? (
              <>
                <BreadcrumbSeparator>
                  <ChevronRight aria-hidden="true" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    render={
                      <Link
                        href={`/categories/${encodeURIComponent(listing.category._id)}`}
                      />
                    }
                  >
                    {listing.category.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            ) : null}
            <BreadcrumbSeparator>
              <ChevronRight aria-hidden="true" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage>{listing.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <section
          aria-label="Listing details"
          className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8"
        >
          <div className="space-y-6 lg:col-span-7">
            <ListingGallery listing={listing} />

            <Card>
              <CardHeader>
                <CardTitle>About This Item</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 whitespace-pre-line text-muted-foreground sm:text-base">
                  {listing.description}
                </p>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <Card>
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-primary">
                    {listing.category?.name || "Category unavailable"}
                  </p>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {listing.status !== "active" ? (
                      <Badge
                        variant={
                          listing.status === "rejected"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {getStatusLabel(listing.status)}
                      </Badge>
                    ) : null}
                    <Badge variant="outline">
                      {getConditionLabel(listing.condition)}
                    </Badge>
                  </div>
                </div>

                <h1 className="font-heading text-2xl leading-tight font-semibold sm:text-3xl">
                  {listing.title}
                </h1>

                <p className="text-3xl font-semibold tabular-nums">
                  ৳ {formattedPrice}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <MapPin
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    {listing.location}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Eye className="size-4" aria-hidden="true" />
                    {listing.views.toLocaleString("en-BD")} views
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <ListingPurchaseActions
                      listing={listing}
                      isOwner={isOwner}
                      viewer={viewer}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-lg"
                    aria-label="Wishlist coming in a later update"
                    title="Wishlist coming in a later update"
                    disabled
                  >
                    <Heart className="size-5" aria-hidden="true" />
                  </Button>
                </div>
                {listing.status === "active" && !isOwner ? (
                  <p className="text-xs text-muted-foreground">
                    You can review delivery and payment details at checkout.
                  </p>
                ) : null}
              </CardContent>
            </Card>

            <SellerInformation listing={listing} />
          </aside>
        </section>

        <Separator />
        <SellerReviewsPlaceholder />
        <RelatedListings
          categoryId={listing.categoryId}
          currentListingId={listing._id}
        />
      </div>
    </main>
  )
}

// listing-এর সব ছবি thumbnail দিয়ে নির্বাচন করা যায়।
function ListingGallery({ listing }: { listing: PublicListingDetails }) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const selectedImage = listing.images[selectedImageIndex] || ""

  return (
    <section aria-label="Listing photos" className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
        <CatalogImage
          key={selectedImage}
          src={selectedImage}
          alt={`${listing.title} photo ${selectedImageIndex + 1}`}
          sizes="(max-width: 1024px) 100vw, 58vw"
        />
      </div>
      {listing.images.length > 1 ? (
        <div
          role="group"
          aria-label="Listing photo thumbnails"
          className="grid grid-cols-4 gap-3 sm:grid-cols-5"
        >
          {listing.images.map((image, index) => (
            <Button
              key={`${image}-${index}`}
              type="button"
              variant="outline"
              aria-label={`View listing photo ${index + 1}`}
              aria-pressed={selectedImageIndex === index}
              onClick={() => setSelectedImageIndex(index)}
              className={`relative aspect-[4/3] h-auto overflow-hidden p-0 ${
                selectedImageIndex === index
                  ? "border-2 border-primary"
                  : "border border-border"
              }`}
            >
              <CatalogImage
                key={image}
                src={image}
                alt=""
                sizes="(max-width: 640px) 25vw, 12vw"
              />
            </Button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
