"use client"

import Image from "next/image"
import { useCallback, useEffect, useState } from "react"
import {
  CalendarDays,
  Check,
  CircleCheck,
  Clock3,
  Eye,
  ImageIcon,
  MapPin,
  Package,
  Pin,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  getAdminFeaturedListings,
  getAdminListings,
  getAdminStats,
  removeAdminListing,
  reviewAdminListing,
  toggleAdminListingPin,
  type AdminFeaturedListing,
  type AdminListing,
  type AdminListingsPage,
  type AdminStats,
} from "@/lib/admin-dashboard-api"

const PAGE_SIZE = 20
const listingFilters = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
]
const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })
const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
})

type ListingAction = "approve" | "reject" | "pin" | "unpin" | "remove"

interface ListingActionRequest {
  action: ListingAction
  listing: AdminListing
}

// তারিখ বৈধ হলে পরিচিত ফরম্যাটে দেখানো হয়।
function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

// listing-এর price BDT চিহ্নসহ দেখানো হয়।
function formatPrice(value: number): string {
  return `৳${priceFormatter.format(value)}`
}

// ছবি দেখানোর আগে নিরাপদ HTTP URL নিশ্চিত করা হয়।
function getSafeImageUrl(value: string | undefined): string | null {
  if (!value) {
    return null
  }
  try {
    const url = new URL(value)
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null
    }
    return url.toString()
  } catch {
    return null
  }
}

// listing data লোড হওয়া পর্যন্ত table skeleton দেখানো হয়।
function ListingsTableSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-0 p-0">
        <div className="space-y-4 p-4">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// listing moderation table, filters ও preview পরিচালনা করা হয়।
export function AdminListings() {
  const [listingsPage, setListingsPage] = useState<AdminListingsPage | null>(
    null
  )
  const [featuredPicks, setFeaturedPicks] = useState<AdminFeaturedListing[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [totalListings, setTotalListings] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [statsError, setStatsError] = useState("")
  const [searchText, setSearchText] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [pinnedOnly, setPinnedOnly] = useState(false)
  const [sort, setSort] = useState("newest")
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [statsRetry, setStatsRetry] = useState(0)
  const [featuredRetry, setFeaturedRetry] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true)
  const [featuredError, setFeaturedError] = useState("")
  const [action, setAction] = useState<ListingActionRequest | null>(null)
  const [actionError, setActionError] = useState("")
  const [isMutating, setIsMutating] = useState(false)
  const [previewListing, setPreviewListing] = useState<AdminListing | null>(
    null
  )

  // search input থামলে server query value হালনাগাদ করা হয়।
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchText])

  // বর্তমান homepage picks admin API থেকে আনা হয়।
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setIsFeaturedLoading(true)
      void getAdminFeaturedListings()
        .then((result) => {
          if (!active) return
          setFeaturedPicks(result)
          setFeaturedError("")
        })
        .catch((requestError: unknown) => {
          if (!active) return
          setFeaturedPicks([])
          setFeaturedError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load featured listings."
          )
        })
        .finally(() => {
          if (active) setIsFeaturedLoading(false)
        })
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [featuredRetry])

  // filter ও pagination বদলালে admin listing API থেকে তথ্য আনা হয়।
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      void getAdminListings(
        search,
        status === "all" ? "" : status,
        sort,
        page,
        PAGE_SIZE,
        pinnedOnly
      )
        .then((result) => {
          if (!active) {
            return
          }
          setListingsPage(result)
          setError("")
          if (result.totalPages > 0 && page > result.totalPages) {
            setPage(result.totalPages)
          }
        })
        .catch((requestError: unknown) => {
          if (!active) {
            return
          }
          setListingsPage(null)
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load marketplace listings."
          )
        })
        .finally(() => {
          if (active) {
            setIsLoading(false)
          }
        })
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, pinnedOnly, retry, search, sort, status])

  // summary card-এর status count admin stats API থেকে আনা হয়।
  const loadStats = useCallback(async () => {
    try {
      const [statsResult, totalResult] = await Promise.all([
        getAdminStats(),
        getAdminListings("", "", "newest", 1, 1),
      ])
      setStats(statsResult)
      setTotalListings(totalResult.total)
      setStatsError("")
    } catch (requestError) {
      setStatsError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load listing summary counts."
      )
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStats()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadStats, statsRetry])

  // confirmation-এর পর listing action server-এ প্রয়োগ করা হয়।
  async function confirmListingAction() {
    if (!action) {
      return
    }
    setIsMutating(true)
    setActionError("")
    try {
      if (action.action === "remove") {
        await removeAdminListing(action.listing._id)
        toast.success("Listing removed.")
      } else if (action.action === "pin" || action.action === "unpin") {
        await toggleAdminListingPin(action.listing._id)
        toast.success(
          action.action === "pin"
            ? "Listing pinned to home."
            : "Listing unpinned."
        )
      } else {
        await reviewAdminListing(action.listing._id, action.action)
        const successMessage: Record<"approve" | "reject", string> = {
          approve: "Listing approved and published.",
          reject: "Listing rejected.",
        }
        toast.success(successMessage[action.action])
      }
      setAction(null)
      setRetry((value) => value + 1)
      setStatsRetry((value) => value + 1)
      setFeaturedRetry((value) => value + 1)
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "The listing action could not be completed."
      setActionError(message)
      toast.error(message)
    } finally {
      setIsMutating(false)
    }
  }

  const currentPageFeatured = listingsPage?.items.filter(
    (listing) => listing.isFeatured === true
  ).length
  const cards = [
    {
      label: "Total Listings",
      value: totalListings?.toLocaleString("en-US") ?? "—",
      note: "Across the marketplace",
      icon: Package,
      className: "text-primary",
    },
    {
      label: "Pending Review",
      value: stats
        ? (stats.listingsByStatus.pending || 0).toLocaleString("en-US")
        : "—",
      note: "Needs moderation",
      icon: Clock3,
      className: "text-amber-600",
    },
    {
      label: "Active Live",
      value: stats
        ? (stats.listingsByStatus.active || 0).toLocaleString("en-US")
        : "—",
      note: "Visible to buyers",
      icon: CircleCheck,
      className: "text-emerald-600",
    },
    {
      label: "Featured",
      value: currentPageFeatured?.toLocaleString("en-US") ?? "—",
      note: `On this page${listingsPage ? ` (${listingsPage.items.length} listings)` : ""}`,
      icon: Pin,
      className: "text-primary",
    },
  ]

  const pageStart = listingsPage?.total
    ? (listingsPage.page - 1) * PAGE_SIZE + 1
    : 0
  const pageEnd = listingsPage
    ? Math.min(listingsPage.page * PAGE_SIZE, listingsPage.total)
    : 0
  const firstVisiblePage = Math.max(
    1,
    Math.min(page - 1, (listingsPage?.totalPages || 1) - 2)
  )
  const visiblePages = Array.from(
    { length: Math.min(3, listingsPage?.totalPages || 0) },
    (_, index) => firstVisiblePage + index
  )

  const confirmationText: Record<
    ListingAction,
    { title: string; message: string }
  > = {
    approve: {
      title: "Approve and publish this listing?",
      message:
        "This listing will become active and visible to marketplace buyers.",
    },
    reject: {
      title: "Reject this listing?",
      message: "The seller will be notified that this listing was rejected.",
    },
    pin: {
      title: "Pin this listing to the home page?",
      message:
        "This listing will replace the current pinned item in its category.",
    },
    unpin: {
      title: "Unpin this listing?",
      message: "This category will return to automatic featured selection.",
    },
    remove: {
      title: "Remove this listing?",
      message:
        "The listing will be hidden from the marketplace. Existing order history is preserved.",
    },
  }

  // table-এ প্রতিটি listing-এর প্রয়োজনীয় তথ্য ও moderation action দেখানো হয়।
  const tableContent = error ? (
    <ErrorMessage
      title="Could not load listings"
      message={error}
      onRetry={() => setRetry((value) => value + 1)}
    />
  ) : isLoading ? (
    <ListingsTableSkeleton />
  ) : listingsPage?.items.length ? (
    <>
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[1120px]">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="min-w-60">Listing</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listingsPage.items.map((listing) => {
                  const imageUrl = getSafeImageUrl(listing.images[0])
                  const sellerName =
                    listing.seller?.businessName ||
                    listing.seller?.name ||
                    "Seller unavailable"
                  return (
                    <TableRow key={listing._id}>
                      <TableCell>
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt=""
                                fill
                                unoptimized
                                sizes="44px"
                                className="object-cover"
                              />
                            ) : (
                              <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              className="max-w-56 truncate text-left font-medium text-foreground hover:text-primary"
                              onClick={() => setPreviewListing(listing)}
                            >
                              {listing.title}
                            </button>
                            <div className="mt-1 flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">
                                {listing.condition}
                              </span>
                              {listing.isFeatured ? (
                                <Badge
                                  variant="secondary"
                                  className="px-1.5 py-0 text-[10px]"
                                >
                                  Featured
                                </Badge>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex min-w-0 items-center gap-2">
                          <Avatar className="size-8 shrink-0">
                            <AvatarImage
                              src={
                                getSafeImageUrl(
                                  listing.seller?.image || undefined
                                ) || undefined
                              }
                              alt={sellerName}
                            />
                            <AvatarFallback>
                              {sellerName.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="max-w-36 truncate text-sm font-medium">
                              {sellerName}
                            </p>
                            {listing.seller?.location ? (
                              <p className="max-w-36 truncate text-xs text-muted-foreground">
                                {listing.seller.location}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-36 truncate">
                        {listing.category?.name || "Uncategorized"}
                      </TableCell>
                      <TableCell className="font-medium whitespace-nowrap">
                        {formatPrice(listing.price)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={listing.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(listing.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label={`Preview ${listing.title}`}
                            title="Preview"
                            onClick={() => setPreviewListing(listing)}
                          >
                            <Eye className="size-4" />
                          </Button>
                          {listing.status === "pending" ? (
                            <>
                              <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                aria-label={`Approve ${listing.title}`}
                                title="Approve"
                                onClick={() => {
                                  setActionError("")
                                  setAction({ action: "approve", listing })
                                }}
                              >
                                <Check className="size-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label={`Reject ${listing.title}`}
                                title="Reject"
                                onClick={() => {
                                  setActionError("")
                                  setAction({ action: "reject", listing })
                                }}
                              >
                                <X className="size-4" />
                              </Button>
                            </>
                          ) : null}
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Button
                                    type="button"
                                    variant={
                                      listing.isFeatured
                                        ? "secondary"
                                        : "outline"
                                    }
                                    size="sm"
                                    disabled={
                                      listing.status !== "active" &&
                                      !listing.isFeatured
                                    }
                                    aria-label={`${listing.isFeatured ? "Unpin" : "Pin to home"} ${listing.title}`}
                                    onClick={() => {
                                      setActionError("")
                                      setAction({
                                        action: listing.isFeatured
                                          ? "unpin"
                                          : "pin",
                                        listing,
                                      })
                                    }}
                                  />
                                }
                              >
                                <Pin className="size-4" />
                                {listing.isFeatured ? "Unpin" : "Pin to home"}
                              </TooltipTrigger>
                              <TooltipContent>
                                {listing.isFeatured
                                  ? "Unpin this listing from its category"
                                  : "Pin this listing as the featured item of its category"}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            aria-label={`Remove ${listing.title}`}
                            title="Remove"
                            onClick={() => {
                              setActionError("")
                              setAction({ action: "remove", listing })
                            }}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Showing {pageStart.toLocaleString("en-US")}–
              {pageEnd.toLocaleString("en-US")} of{" "}
              {listingsPage.total.toLocaleString("en-US")} listings
            </p>
            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    aria-disabled={page <= 1}
                    className={
                      page <= 1 ? "pointer-events-none opacity-50" : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      setPage((value) => Math.max(1, value - 1))
                    }}
                  />
                </PaginationItem>
                {visiblePages.map((visiblePage) => (
                  <PaginationItem key={visiblePage}>
                    <PaginationLink
                      href="#"
                      isActive={visiblePage === page}
                      aria-label={`Go to page ${visiblePage}`}
                      onClick={(event) => {
                        event.preventDefault()
                        setPage(visiblePage)
                      }}
                    >
                      {visiblePage}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    aria-disabled={page >= listingsPage.totalPages}
                    className={
                      page >= listingsPage.totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      setPage((value) =>
                        Math.min(listingsPage.totalPages, value + 1)
                      )
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </CardContent>
      </Card>
    </>
  ) : (
    <EmptyState
      icon={Package}
      title="No listings found"
      description="Try another search or status filter."
    />
  )

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Marketplace Listings"
        description="Review submissions, pin category picks for the home page, or remove policy violations."
      />

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-semibold">Featured on Home Page</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              One selected listing per active category, up to six.
            </p>
          </div>
          {isFeaturedLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Card
                  key={index}
                  className="flex-row items-center gap-3 p-3 shadow-none"
                >
                  <Skeleton className="size-16 shrink-0 rounded-md" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : featuredError ? (
            <ErrorMessage
              title="Could not load home picks"
              message={featuredError}
              onRetry={() => setFeaturedRetry((value) => value + 1)}
            />
          ) : featuredPicks.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {featuredPicks.map((pick) => {
                const imageUrl = getSafeImageUrl(pick.image)
                const reasonVariant =
                  pick.reason === "Pinned by admin"
                    ? "secondary"
                    : pick.reason === "Top seller"
                      ? "default"
                      : "outline"
                return (
                  <Card
                    key={pick._id}
                    className="flex-row items-center gap-3 p-3 shadow-none"
                  >
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt=""
                          fill
                          unoptimized
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-medium text-muted-foreground">
                          {pick.category}
                        </p>
                        <Badge variant={reasonVariant}>{pick.reason}</Badge>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold">
                        {pick.title}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-primary">
                        {formatPrice(pick.price)}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {pick.sellerName} · {pick.salesCount} successful sales
                      </p>
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : (
            <EmptyState
              icon={Package}
              title="No featured listings yet"
              description="Active listings will be selected automatically. Pin a listing to choose a category pick."
            />
          )}
        </CardContent>
      </Card>

      <section
        aria-label="Listing summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map(({ label, value, note, icon: Icon, className }) => (
          <Card key={label} className="h-full">
            <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  {value}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {note}
                </p>
              </div>
              <Icon className={`mt-1 size-4 shrink-0 ${className}`} />
            </CardContent>
          </Card>
        ))}
      </section>

      {statsError ? (
        <ErrorMessage
          title="Could not load listing summary"
          message={statsError}
          onRetry={() => setStatsRetry((value) => value + 1)}
        />
      ) : null}

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchText}
                maxLength={100}
                placeholder="Search by listing title..."
                aria-label="Search listings by title"
                className="pl-9"
                onChange={(event) => setSearchText(event.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="shrink-0 text-xs text-muted-foreground">
                Sort by
              </span>
              <Select
                value={sort}
                onValueChange={(value) => {
                  if (value) {
                    setSort(value)
                    setPage(1)
                  }
                }}
              >
                <SelectTrigger aria-label="Sort listings" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="admin-pinned-listings-only"
              checked={pinnedOnly}
              onCheckedChange={(checked) => {
                setPinnedOnly(checked === true)
                setPage(1)
              }}
            />
            <Label htmlFor="admin-pinned-listings-only">Pinned only</Label>
          </div>

          <Tabs
            value={status}
            onValueChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          >
            <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto bg-transparent p-0">
              {listingFilters.map((filter) => (
                <TabsTrigger
                  key={filter.value}
                  value={filter.value}
                  className="h-8 shrink-0 rounded-full border border-border px-3 text-xs data-active:bg-primary/10 data-active:text-primary"
                >
                  {filter.label}
                  {filter.value === "all" && listingsPage
                    ? ` (${listingsPage.total})`
                    : ""}
                  {filter.value === "pending" && stats
                    ? ` (${stats.listingsByStatus.pending || 0})`
                    : ""}
                  {filter.value === "active" && stats
                    ? ` (${stats.listingsByStatus.active || 0})`
                    : ""}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={status} className="mt-4">
              {tableContent}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog
        open={previewListing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewListing(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Listing preview</DialogTitle>
            <DialogDescription>
              Full listing details as submitted by the seller.
            </DialogDescription>
          </DialogHeader>
          {previewListing ? (
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
                  {getSafeImageUrl(previewListing.images[0]) ? (
                    <Image
                      src={getSafeImageUrl(previewListing.images[0]) || ""}
                      alt={previewListing.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 600px"
                      className="object-contain"
                    />
                  ) : (
                    <ImageIcon className="absolute inset-0 m-auto size-10 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={previewListing.status} />
                      {previewListing.isFeatured ? (
                        <Badge variant="secondary">Featured</Badge>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-xl font-semibold">
                      {previewListing.title}
                    </h3>
                    <p className="mt-1 text-xl font-semibold text-primary">
                      {formatPrice(previewListing.price)}
                    </p>
                  </div>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <Package className="size-4 shrink-0" />
                      {previewListing.category?.name || "Uncategorized"} ·{" "}
                      {previewListing.condition}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0" />
                      {previewListing.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays className="size-4 shrink-0" />
                      Listed {formatDate(previewListing.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border p-3">
                    <Avatar className="size-10 shrink-0">
                      <AvatarImage
                        src={
                          getSafeImageUrl(
                            previewListing.seller?.image || undefined
                          ) || undefined
                        }
                        alt={previewListing.seller?.name || "Seller"}
                      />
                      <AvatarFallback>
                        {(previewListing.seller?.name || "S")
                          .slice(0, 1)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {previewListing.seller?.businessName ||
                          previewListing.seller?.name ||
                          "Seller unavailable"}
                      </p>
                      <p className="text-xs text-muted-foreground">Seller</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-medium">Description</h3>
                <p className="text-sm leading-6 whitespace-pre-wrap text-muted-foreground">
                  {previewListing.description}
                </p>
              </div>
              {previewListing.images.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto">
                  {previewListing.images.slice(1).map((image, index) => {
                    const safeImage = getSafeImageUrl(image)
                    if (!safeImage) {
                      return null
                    }
                    return (
                      <Image
                        key={`${image}-${index}`}
                        src={safeImage}
                        alt={`${previewListing.title} photo ${index + 2}`}
                        width={72}
                        height={72}
                        unoptimized
                        className="size-[72px] shrink-0 rounded-lg border object-cover"
                      />
                    )
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !isMutating) {
            setAction(null)
            setActionError("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {action
                ? confirmationText[action.action].title
                : "Confirm listing action"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {action ? confirmationText[action.action].message : ""}
              {action ? (
                <span className="mt-2 block font-medium text-foreground">
                  {action.listing.title}
                </span>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {actionError ? (
            <p role="alert" className="text-sm text-destructive">
              {actionError}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isMutating}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isMutating}
              onClick={(event) => {
                event.preventDefault()
                void confirmListingAction()
              }}
            >
              {isMutating ? "Working..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
