import Link from "next/link"
import { MapPin } from "lucide-react"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { CatalogCondition, PublicListing } from "@/lib/public-catalog-api"

interface ListingCardProps {
  listing: PublicListing
}

const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
})

// condition অনুযায়ী shadcn badge variant বেছে নেওয়া হয়।
function getConditionVariant(
  condition: CatalogCondition
): "default" | "secondary" | "outline" {
  if (condition === "new") {
    return "default"
  }
  if (condition === "refurbished") {
    return "secondary"
  }
  return "outline"
}

// listing-এর ছবি, তথ্য, দাম ও বিস্তারিত লিংক সমান কার্ডে দেখানো হয়।
export function ListingCard({ listing }: ListingCardProps) {
  const conditionLabel =
    listing.condition === "like-new"
      ? "Like New"
      : listing.condition === "refurbished"
        ? "Refurbished"
        : listing.condition[0].toUpperCase() + listing.condition.slice(1)

  return (
    <Card className="h-full gap-0 p-0">
      <div className="relative aspect-[4/3] w-full bg-muted">
        <CatalogImage
          key={listing.images[0] || ""}
          src={listing.images[0] || ""}
          alt={listing.title}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-1 text-xs font-medium text-primary">
            {listing.category?.name || ""}
          </p>
          <Badge
            variant={getConditionVariant(listing.condition)}
            className="shrink-0"
          >
            {conditionLabel}
          </Badge>
        </div>
        <h2 className="mt-2 line-clamp-1 font-heading text-base font-semibold">
          {listing.title}
        </h2>
        <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {listing.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex min-h-14 items-center justify-between gap-3 border-t border-border pt-3">
            <p className="text-lg font-semibold whitespace-nowrap tabular-nums">
              ৳{priceFormatter.format(listing.price)}
            </p>
            <p className="flex min-w-0 items-center gap-1 text-right text-xs text-muted-foreground">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-2">{listing.location}</span>
            </p>
          </div>
          <Button
            nativeButton={false}
            render={
              <Link href={`/listings/${encodeURIComponent(listing._id)}`} />
            }
            className="mt-3 h-11 w-full"
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
