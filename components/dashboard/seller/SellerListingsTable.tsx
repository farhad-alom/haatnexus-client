"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import {
  Image as ImageIcon,
  PackageOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  getMyListings,
  getListingApiToken,
  LISTING_API_URL,
  readListingApiResponse,
  type ListingStatus,
  type SellerListing,
} from "@/lib/listing-api"

type StatusFilter = "all" | ListingStatus

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
]

// listing status অনুযায়ী badge-এর রং ঠিক করা হয়।
function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const className =
    status === "active"
      ? "border-0 bg-emerald-100 text-emerald-800"
      : status === "pending"
        ? "border-0 bg-amber-100 text-amber-800"
        : status === "rejected"
          ? "border-0 bg-rose-100 text-rose-800"
          : status === "sold"
            ? "border-0 bg-slate-100 text-slate-700"
            : "border-0 bg-muted text-muted-foreground"
  const label = status === "approved" ? "Approved" : status

  return (
    <Badge className={`${className} capitalize`} variant="outline">
      {label}
    </Badge>
  )
}

// তারিখ ও BDT মূল্য সহজে পড়ার মতো করে দেখানো হয়।
function formatListingDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }
  return date.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function formatListingPrice(value: number): string {
  return `৳${value.toLocaleString("en-BD")}`
}

// seller-এর listing API থেকে লোড করে error দেখানো হয়।
export function SellerListingsTable() {
  const [listings, setListings] = useState<SellerListing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [deleteTarget, setDeleteTarget] = useState<SellerListing | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let isCurrent = true
    async function loadInitialListings() {
      try {
        const data = await getMyListings()
        if (isCurrent) {
          setListings(data)
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load your listings."
          )
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    void loadInitialListings()
    return () => {
      isCurrent = false
    }
  }, [])

  // seller চাইলে listing table আবার লোড করে।
  async function retryLoading() {
    setLoadError("")
    setIsLoading(true)
    try {
      setListings(await getMyListings())
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your listings."
      )
    } finally {
      setIsLoading(false)
    }
  }

  const filteredListings = useMemo(() => {
    const searchText = search.trim().toLowerCase()
    return listings.filter((listing) => {
      const matchesSearch = listing.title.toLowerCase().includes(searchText)
      const matchesStatus =
        statusFilter === "all" || listing.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [listings, search, statusFilter])

  // seller-এর নিশ্চিত করা listing soft delete করা হয়।
  async function handleDeleteListing() {
    if (!deleteTarget) {
      return
    }

    setIsDeleting(true)
    try {
      const token = await getListingApiToken()
      const response = await fetch(
        `${LISTING_API_URL}/api/listings/${encodeURIComponent(deleteTarget._id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      await readListingApiResponse(response)
      setListings((current) =>
        current.filter((listing) => listing._id !== deleteTarget._id)
      )
      toast.success("Listing deleted successfully.")
      setDeleteTarget(null)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not delete this listing."
      toast.error(message)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          title="Manage Your Listings"
          description="Track approval status, views, and updates for items in your storefront."
        />
        <TableSkeleton columns={6} rows={5} />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          title="Manage Your Listings"
          description="Track approval status, views, and updates for items in your storefront."
        />
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-destructive">{loadError}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void retryLoading()}
          >
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Your Listings"
        description="Track approval status, views, and updates for items in your storefront."
        action={{
          label: "Create Listing",
          href: "/dashboard/seller/listings/create",
          icon: <Plus className="size-4" />,
        }}
      />

      <section
        aria-label="Listing filters"
        className="space-y-3 rounded-xl border border-border bg-card p-4"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search listings by title"
            className="h-10 pl-9"
            placeholder="Search listings by title..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((filter) => {
            const count =
              filter.value === "all"
                ? listings.length
                : listings.filter((listing) => listing.status === filter.value)
                    .length
            const isSelected = statusFilter === filter.value
            return (
              <Button
                key={filter.value}
                type="button"
                size="sm"
                variant={isSelected ? "default" : "outline"}
                className="shrink-0 rounded-full"
                aria-pressed={isSelected}
                onClick={() => setStatusFilter(filter.value)}
              >
                {filter.label} ({count})
              </Button>
            )
          })}
        </div>
      </section>

      {filteredListings.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title={
            listings.length === 0
              ? "No listings yet"
              : "No listings match your filter"
          }
          description={
            listings.length === 0
              ? "Create your first listing to start selling on HaatNexus."
              : "Try another title or status, or clear your filters."
          }
          action={
            listings.length === 0 ? (
              <Button
                render={<Link href="/dashboard/seller/listings/create" />}
              >
                <Plus className="size-4" />
                Create Listing
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch("")
                  setStatusFilter("all")
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="min-w-72">Listing</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredListings.map((listing) => (
                <TableRow key={listing._id}>
                  <TableCell>
                    <div className="flex min-w-0 items-center gap-3">
                      {listing.images[0] ? (
                        <Image
                          src={listing.images[0]}
                          alt={listing.title}
                          width={48}
                          height={48}
                          unoptimized
                          className="size-12 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <ImageIcon className="size-5" />
                        </div>
                      )}
                      <span className="max-w-72 truncate font-medium text-foreground">
                        {listing.title}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatListingPrice(listing.price)}
                  </TableCell>
                  <TableCell>
                    <ListingStatusBadge status={listing.status} />
                  </TableCell>
                  <TableCell>{listing.views}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatListingDate(listing.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        render={
                          <Link
                            href={`/dashboard/seller/listings/${encodeURIComponent(listing._id)}/edit`}
                            aria-label={`Edit ${listing.title}`}
                          />
                        }
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        aria-label={`Delete ${listing.title}`}
                        onClick={() => setDeleteTarget(listing)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteTarget(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `“${deleteTarget.title}” will be removed from your listings.`
                : "This listing will be removed from your listings."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void handleDeleteListing()}
            >
              {isDeleting ? "Deleting..." : "Delete Listing"}
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
