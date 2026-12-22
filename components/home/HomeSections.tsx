"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  CreditCard,
  HeartHandshake,
  MessageCircleHeart,
  PackageCheck,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserRoundPlus,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { Container } from "@/components/shared/Container"
import { authClient } from "@/lib/auth-client"
import {
  getLatestPublicReviews,
  getPublicCategories,
  getPublicListings,
  type PublicCategory,
  type PublicListing,
  type PublicReview,
} from "@/lib/public-catalog-api"

interface HomeDataState {
  listings: PublicListing[]
  categories: PublicCategory[]
  reviews: PublicReview[]
  listingsLoading: boolean
  categoriesLoading: boolean
  reviewsLoading: boolean
  listingsError: boolean
  categoriesError: boolean
}

interface HomeSessionUser {
  role?: string | null
}

// login অবস্থা অনুযায়ী CTA-র গন্তব্য ঠিক করা হয়।
function getSellingHref(user: HomeSessionUser | undefined): string {
  if (!user) return "/register"
  if (user.role === "admin") return "/dashboard/admin"
  if (user.role === "seller") return "/dashboard/seller"
  return "/dashboard/user/become-seller"
}

const emptyState: HomeDataState = {
  listings: [],
  categories: [],
  reviews: [],
  listingsLoading: true,
  categoriesLoading: true,
  reviewsLoading: true,
  listingsError: false,
  categoriesError: false,
}

const steps = [
  {
    title: "Create Account",
    text: "Sign up in seconds as a buyer, or submit your details to become a verified seller.",
    icon: UserRoundPlus,
  },
  {
    title: "List or Browse",
    text: "Publish clear photos for admin review, or filter moderated listings by city and price.",
    icon: SearchCheck,
  },
  {
    title: "Secure Payment",
    text: "See your order in BDT and complete protected USD checkout through Stripe.",
    icon: CreditCard,
  },
  {
    title: "Receive and Review",
    text: "Confirm delivery once your item arrives and leave an honest rating for the community.",
    icon: PackageCheck,
  },
]

const benefits = [
  {
    title: "Verified Sellers",
    text: "Every seller submits identity information before listing items.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    text: "Admins review submissions for clear photos and honest descriptions.",
    icon: SearchCheck,
  },
  {
    title: "Secure Payments",
    text: "Protected Stripe checkout with server-verified BDT pricing.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    text: "Verified buyer ratings help keep seller reputations accountable.",
    icon: MessageCircleHeart,
  },
  {
    title: "AI Shopping Assistant",
    text: "Haat Assistant helps you discover live listings and learn how buying works.",
    icon: Sparkles,
  },
]

// homepage-এর listing, category ও review API একবারে লোড করা হয়।
function useHomeData() {
  const [state, setState] = useState(emptyState)

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({
      featured: "true",
      limit: "4",
      page: "1",
    })

    getPublicListings(query, controller.signal)
      .then((result) =>
        setState((current) => ({
          ...current,
          listings: result.items.slice(0, 4),
          listingsLoading: false,
        }))
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setState((current) => ({
            ...current,
            listingsLoading: false,
            listingsError: true,
          }))
      })

    getPublicCategories(controller.signal)
      .then((result) =>
        setState((current) => ({
          ...current,
          categories: result,
          categoriesLoading: false,
        }))
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setState((current) => ({
            ...current,
            categoriesLoading: false,
            categoriesError: true,
          }))
      })

    getLatestPublicReviews(controller.signal)
      .then((result) =>
        setState((current) => ({
          ...current,
          reviews: result.slice(0, 3),
          reviewsLoading: false,
        }))
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setState((current) => ({ ...current, reviewsLoading: false }))
      })

    return () => controller.abort()
  }, [])

  return state
}

// featured listing-এর ছবি ও live price সমান compact card-এ দেখানো হয়।
function FeaturedListingCard({ listing }: { listing: PublicListing }) {
  const price = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(listing.price)
  const condition =
    listing.condition === "like-new"
      ? "Like New"
      : listing.condition[0].toUpperCase() + listing.condition.slice(1)
  return (
    <Card className="h-full gap-0 p-0 transition-shadow hover:shadow-md">
      <Link
        href={`/listings/${encodeURIComponent(listing._id)}`}
        className="flex h-full flex-col"
      >
        <div className="relative aspect-[4/3] bg-muted">
          <CatalogImage
            src={listing.images[0] || ""}
            alt={listing.title}
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw"
          />
        </div>
        <CardContent className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-primary/10 px-2 py-1 font-medium text-primary">
              {condition}
            </span>
            <span className="truncate text-muted-foreground">
              {listing.location}
            </span>
          </div>
          <h3 className="line-clamp-1 min-h-5 font-heading font-semibold">
            {listing.title}
          </h3>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-2">
            <span className="font-semibold whitespace-nowrap tabular-nums">
              ৳ {price}
            </span>
            <span className="text-xs font-medium text-primary">
              View details <ArrowRight className="ml-0.5 inline size-3.5" />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}

// API category অনুযায়ী ছবিসহ সমান clickable card তৈরি করা হয়।
function PopularCategoryCard({ category }: { category: PublicCategory }) {
  return (
    <Card className="h-full gap-0 p-0 transition-shadow hover:shadow-md">
      <Link
        href={`/categories/${encodeURIComponent(category._id)}`}
        className="flex h-full flex-col"
      >
        <div className="relative aspect-[4/3] bg-muted">
          <CatalogImage
            src={category.image}
            alt={category.name}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
          />
        </div>
        <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-4">
          <span className="line-clamp-1 font-heading text-sm font-semibold sm:text-base">
            {category.name}
          </span>
          <span className="shrink-0 text-xs font-medium text-primary">
            Browse
          </span>
        </CardContent>
      </Link>
    </Card>
  )
}

// loading বা খালি ফলাফলেও featured listing স্থানের feedback দেখানো হয়।
function FeaturedListings({ data }: { data: HomeDataState }) {
  return (
    <section
      className="scroll-mt-20 border-y border-border/70 bg-card/40 py-12 sm:py-16"
      id="featured-listings"
    >
      <Container className="max-w-8xl">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Featured Listings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Freshly moderated pre-owned finds ready for local delivery.
            </p>
          </div>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/listings" />}
            className="shrink-0 px-0"
          >
            View All <ArrowRight className="size-4" />
          </Button>
        </div>
        {data.listingsLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Card key={index} className="gap-0 p-0">
                <Skeleton className="aspect-[4/3] rounded-none" />
                <div className="space-y-3 p-3 sm:p-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-5 w-2/3" />
                </div>
              </Card>
            ))}
          </div>
        ) : data.listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {data.listings.map((listing) => (
              <FeaturedListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed shadow-none">
            <CardContent className="py-8 text-center">
              <p className="font-medium">
                {data.listingsError
                  ? "Featured listings are temporarily unavailable."
                  : "No featured listings yet."}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore all currently available items instead.
              </p>
              <Button
                className="mt-4"
                nativeButton={false}
                render={<Link href="/listings" />}
              >
                Explore Listings
              </Button>
            </CardContent>
          </Card>
        )}
      </Container>
    </section>
  )
}

// চারটি ধাপে marketplace-এর ব্যবহার বোঝানো হয়।
function HowItWorks() {
  return (
    <section className="py-12 sm:py-16">
      <Container className="max-w-8xl">
        <div className="mb-7 text-center sm:mb-9">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            How HaatNexus Works
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Four straightforward steps from sign-up to safe doorstep delivery.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <Card key={step.title} className="h-full shadow-none">
                <CardContent className="flex h-full flex-col p-4 sm:p-5">
                  <span className="mb-4 flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <p className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                    STEP 0{index + 1}
                  </p>
                  <h3 className="mt-1 font-heading text-base font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.text}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

// real active category দিয়ে popular category grid দেখানো হয়।
function PopularCategories({ data }: { data: HomeDataState }) {
  const categories = data.categories.slice(0, 4)
  return (
    <section className="border-y border-border/70 bg-card/40 py-12 sm:py-16">
      <Container className="max-w-8xl">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Popular Categories
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore curated pre-owned departments across Bangladesh.
            </p>
          </div>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/categories" />}
            className="shrink-0 px-0"
          >
            All Categories
          </Button>
        </div>
        {data.categoriesLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Card key={index} className="gap-0 p-0">
                <Skeleton className="aspect-[4/3] rounded-none" />
                <Skeleton className="m-3 h-5 w-2/3" />
              </Card>
            ))}
          </div>
        ) : categories.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((category) => (
              <PopularCategoryCard key={category._id} category={category} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed shadow-none">
            <CardContent className="py-7 text-center text-sm text-muted-foreground">
              {data.categoriesError
                ? "Categories are temporarily unavailable."
                : "Categories will appear here soon."}
            </CardContent>
          </Card>
        )}
      </Container>
    </section>
  )
}

// marketplace-এর মূল trust সুবিধাগুলো icon card-এ তুলে ধরা হয়।
function WhyChooseUs() {
  return (
    <section className="py-12 sm:py-16">
      <Container className="max-w-8xl">
        <div className="mb-6 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Why Choose HaatNexus
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Built from the ground up to make second-hand commerce feel calm,
            transparent, and dependable.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {benefits.map((benefit) => {
            const Icon = benefit.icon
            return (
              <Card key={benefit.title} className="h-full shadow-none">
                <CardContent className="p-4">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-heading text-sm font-semibold">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {benefit.text}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

// latest API review থাকলেই testimonial section দেখানো হয়।
function CommunityReviews({ data }: { data: HomeDataState }) {
  if (!data.reviewsLoading && !data.reviews.length) return null
  return (
    <section className="border-y border-border/70 bg-card/40 py-12 sm:py-16">
      <Container className="max-w-8xl">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Community Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real stories from buyers and sellers in our community.
          </p>
        </div>
        {data.reviewsLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Card key={index} className="shadow-none">
                <CardContent className="space-y-4 p-5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-9 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {data.reviews.map((review) => (
              <Card key={review._id} className="h-full shadow-none">
                <CardContent className="flex h-full flex-col p-5">
                  <div
                    className="flex items-center gap-1 text-amber-600"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        className="size-3.5"
                        fill={index < review.rating ? "currentColor" : "none"}
                      />
                    ))}
                    <span className="ml-1 text-xs font-semibold">
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-5 flex-1 text-sm leading-6 text-foreground">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                    <Avatar className="size-9">
                      <AvatarImage src={review.reviewer?.image} alt="" />
                      <AvatarFallback>
                        {review.reviewer?.name.slice(0, 1).toUpperCase() || "H"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {review.reviewer?.name || "HaatNexus buyer"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {review.listing?.title || "Verified marketplace review"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}

// homepage-এর loading সহ static ও API section একত্রে সাজানো হয়।
export function HomeSections() {
  const data = useHomeData()
  const { data: session } = authClient.useSession()
  const sellingHref = getSellingHref(
    session?.user as HomeSessionUser | undefined
  )
  return (
    <>
      <FeaturedListings data={data} />
      <HowItWorks />
      <PopularCategories data={data} />
      <WhyChooseUs />
      <CommunityReviews data={data} />
      <section className="py-10 sm:py-14">
        <Container className="max-w-8xl">
          <Card className="border-primary bg-primary text-primary-foreground shadow-none">
            <CardContent className="flex flex-col items-start justify-between gap-6 p-6 sm:p-8 md:flex-row md:items-center md:p-10">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-primary-foreground/80">
                  <HeartHandshake className="size-5" />
                  <span className="text-xs font-semibold tracking-wide uppercase">
                    Your next chapter starts here
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Have quality items ready for a second life?
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-primary-foreground/80">
                  Apply to become a verified HaatNexus seller and reach trusted
                  local buyers across Bangladesh.
                </p>
              </div>
              <Button
                size="lg"
                variant="secondary"
                nativeButton={false}
                render={<Link href={sellingHref} />}
              >
                <Store className="size-4" /> Start Selling{" "}
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>
        </Container>
      </section>
    </>
  )
}
