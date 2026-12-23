"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import {
  Building2,
  Eye,
  FileImage,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  getAdminSellerApplications,
  getAdminSellerDetails,
  getAdminSellers,
  reviewAdminSeller,
  reviewAdminSellerApplication,
  suspendAdminSeller,
  type AdminSellerApplication,
  type AdminSellerDetails,
  type AdminSellerStatus,
  type AdminUser,
} from "@/lib/admin-dashboard-api"

const sellerStatuses: AdminSellerStatus[] = ["pending", "approved", "rejected"]
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
})
const amountFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
})

interface SellerRow {
  id: string
  name: string
  email: string
  role: AdminUser["role"] | "unknown"
  profileImage?: string
  sellerStatus: AdminSellerStatus
  isBanned: boolean
  businessName: string
  businessDescription: string
  documentUrl?: string
  createdAt?: string
  application?: AdminSellerApplication
}

type SellerAction =
  | { kind: "approve" | "reject"; seller: SellerRow }
  | { kind: "suspend"; seller: SellerRow }

// তারিখ বৈধ হলে পরিচিত ফরম্যাটে দেখানো হয়।
function formatDate(value: string | undefined): string {
  if (!value) {
    return "—"
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

// নাম থেকে avatar fallback তৈরি করা হয়।
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0] || "HN").slice(0, 2).toUpperCase()
}

// document preview-এর জন্য শুধু HTTP ও HTTPS URL অনুমোদন করা হয়।
function getSafeDocumentUrl(value: string | undefined): string | null {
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

// application ও seller account একত্র করে status tab-এর সারি তৈরি করা হয়।
function mergeSellerRows(
  status: AdminSellerStatus,
  applications: AdminSellerApplication[],
  sellers: AdminUser[],
): SellerRow[] {
  const rows = new Map<string, SellerRow>()

  for (const application of applications) {
    const sellerId = application.applicant?._id || application.userId
    const applicantRole = application.applicant?.role
    const role =
      applicantRole === "user" ||
      applicantRole === "seller" ||
      applicantRole === "admin"
        ? applicantRole
        : "unknown"
    rows.set(sellerId, {
      id: sellerId,
      name: application.applicant?.name || "Marketplace seller",
      email: application.applicant?.email || "",
      role,
      profileImage: application.applicant?.profileImage,
      sellerStatus: application.status,
      isBanned: false,
      businessName: application.businessName,
      businessDescription: application.businessDescription,
      documentUrl: application.nidOrDocument,
      createdAt: application.createdAt,
      application,
    })
  }

  for (const seller of sellers) {
    const existing = rows.get(seller._id)
    rows.set(seller._id, {
      id: seller._id,
      name: seller.name,
      email: seller.email,
      role: seller.role,
      profileImage: seller.profileImage,
      sellerStatus: seller.sellerStatus || status,
      isBanned: seller.isBanned === true,
      businessName: seller.businessName || existing?.businessName || "",
      businessDescription:
        seller.businessDescription || existing?.businessDescription || "",
      documentUrl: existing?.documentUrl,
      createdAt: existing?.createdAt || seller.createdAt,
      application: existing?.application,
    })
  }

  return Array.from(rows.values()).sort((first, second) => {
    const firstDate = first.createdAt ? new Date(first.createdAt).getTime() : 0
    const secondDate = second.createdAt ? new Date(second.createdAt).getTime() : 0
    return secondDate - firstDate
  })
}

// seller tabs, application review এবং seller records পরিচালনা করা হয়।
export function AdminSellers() {
  const [status, setStatus] = useState<AdminSellerStatus>("pending")
  const [sellers, setSellers] = useState<SellerRow[]>([])
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedApplication, setSelectedApplication] =
    useState<AdminSellerApplication | null>(null)
  const [selectedSeller, setSelectedSeller] = useState<SellerRow | null>(null)
  const [sellerDetails, setSellerDetails] =
    useState<AdminSellerDetails | null>(null)
  const [sellerDetailsError, setSellerDetailsError] = useState("")
  const [isLoadingSellerDetails, setIsLoadingSellerDetails] = useState(false)
  const [action, setAction] = useState<SellerAction | null>(null)
  const [isMutating, setIsMutating] = useState(false)

  // status বা retry বদলালে application ও seller list আনা হয়।
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      void Promise.all([
        getAdminSellerApplications(status),
        getAdminSellers(status),
      ])
        .then(([applications, result]) => {
          if (!active) {
            return
          }
          setSellers(mergeSellerRows(status, applications, result.items))
          setError("")
        })
        .catch((requestError: unknown) => {
          if (!active) {
            return
          }
          setSellers([])
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load sellers.",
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
  }, [retry, status])

  // seller-এর listings ও sales details dialog-এ আনা হয়।
  async function openSellerDetails(seller: SellerRow) {
    setSelectedSeller(seller)
    setSellerDetails(null)
    setSellerDetailsError("")
    setIsLoadingSellerDetails(true)
    try {
      const details = await getAdminSellerDetails(seller.id)
      setSellerDetails(details)
    } catch (requestError) {
      setSellerDetailsError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load seller details.",
      )
    } finally {
      setIsLoadingSellerDetails(false)
    }
  }

  // confirm করা application বা suspension action প্রয়োগ করা হয়।
  async function confirmSellerAction() {
    if (!action) {
      return
    }
    setIsMutating(true)
    try {
      if (action.kind === "approve" || action.kind === "reject") {
        const applicationId = action.seller.application?._id
        if (applicationId) {
          await reviewAdminSellerApplication(applicationId, action.kind)
        } else {
          await reviewAdminSeller(action.seller.id, action.kind)
        }
        toast.success(
          action.kind === "approve"
            ? "Seller approved. Seller access is now enabled."
            : "Seller request rejected.",
        )
        setSelectedApplication(null)
      } else {
        await suspendAdminSeller(action.seller.id)
        toast.success("Seller suspended.")
      }
      setAction(null)
      setRetry((value) => value + 1)
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "The seller update could not be completed.",
      )
    } finally {
      setIsMutating(false)
    }
  }

  const actionTitle =
    action?.kind === "approve"
      ? "Approve this seller application?"
      : action?.kind === "reject"
        ? "Reject this seller application?"
        : "Suspend this seller?"

  const actionDescription =
    action?.kind === "approve"
      ? "The applicant will receive approved seller access."
      : action?.kind === "reject"
        ? "The applicant will be notified that the application was rejected."
        : "This seller will lose access to seller actions until re-enabled."

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Sellers"
        description="Review applications, verify business documents, and manage seller access."
      />

      <Tabs
        value={status}
        onValueChange={(value) => {
          if (sellerStatuses.includes(value as AdminSellerStatus)) {
            setStatus(value as AdminSellerStatus)
          }
        }}
      >
        <TabsList className="h-auto w-fit max-w-full flex-wrap justify-start">
          {sellerStatuses.map((sellerStatus) => (
            <TabsTrigger
              key={sellerStatus}
              value={sellerStatus}
              className="px-4 capitalize"
            >
              {sellerStatus}
            </TabsTrigger>
          ))}
        </TabsList>

        {sellerStatuses.map((sellerStatus) => (
          <TabsContent key={sellerStatus} value={sellerStatus} className="mt-4">
            {error ? (
              <ErrorMessage
                title="Could not load sellers"
                message={error}
                onRetry={() => setRetry((value) => value + 1)}
              />
            ) : isLoading ? (
              <SellerTableSkeleton />
            ) : sellers.length ? (
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table className="min-w-[1000px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Seller</TableHead>
                          <TableHead>Business</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Submitted</TableHead>
                          <TableHead className="whitespace-nowrap text-right">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sellers.map((seller) => (
                          <TableRow key={seller.id}>
                            <TableCell className="whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <Avatar className="size-9 shrink-0">
                                  <AvatarImage
                                    src={seller.profileImage}
                                    alt={seller.name}
                                  />
                                  <AvatarFallback>
                                    {getInitials(seller.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                  <p className="max-w-52 truncate font-medium">
                                    {seller.name}
                                  </p>
                                  <p className="max-w-56 truncate text-xs text-muted-foreground">
                                    {seller.email || "Email unavailable"}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="max-w-48 truncate font-medium">
                                {seller.businessName || "Not provided"}
                              </p>
                              {seller.role === "seller" ? (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Seller account
                                </p>
                              ) : (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Application
                                </p>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                <StatusBadge status={seller.sellerStatus} />
                                {seller.isBanned ? (
                                  <StatusBadge status="suspended" />
                                ) : null}
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-muted-foreground">
                              {formatDate(seller.createdAt)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              <div className="flex justify-end gap-2">
                                {seller.application &&
                                seller.sellerStatus === "pending" ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setSelectedApplication(seller.application || null)
                                    }
                                  >
                                    <Eye className="size-4" />
                                    Review
                                  </Button>
                                ) : null}
                                {!seller.application &&
                                seller.role === "seller" &&
                                seller.sellerStatus === "pending" ? (
                                  <>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() =>
                                        setAction({ kind: "approve", seller })
                                      }
                                    >
                                      <ShieldCheck className="size-4" />
                                      Approve
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="sm"
                                      onClick={() =>
                                        setAction({ kind: "reject", seller })
                                      }
                                    >
                                      <ShieldAlert className="size-4" />
                                      Reject
                                    </Button>
                                  </>
                                ) : null}
                                {seller.role === "seller" ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => void openSellerDetails(seller)}
                                  >
                                    <Building2 className="size-4" />
                                    Listings &amp; Sales
                                  </Button>
                                ) : null}
                                {seller.role === "seller" &&
                                seller.sellerStatus === "approved" &&
                                !seller.isBanned ? (
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() =>
                                      setAction({ kind: "suspend", seller })
                                    }
                                  >
                                    <ShieldAlert className="size-4" />
                                    Suspend
                                  </Button>
                                ) : null}
                                {seller.isBanned ? (
                                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                    <ShieldCheck className="size-4" />
                                    Suspended
                                  </span>
                                ) : null}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <EmptyState
                icon={Building2}
                title={`No ${sellerStatus} sellers`}
                description={
                  sellerStatus === "pending"
                    ? "New seller applications will appear here for review."
                    : `There are no ${sellerStatus} seller records to show.`
                }
              />
            )}
          </TabsContent>
        ))}
      </Tabs>

      <Dialog
        open={selectedApplication !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedApplication(null)
          }
        }}
      >
        <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review Seller Application</DialogTitle>
            <DialogDescription>
              Check the business information and submitted document before deciding.
            </DialogDescription>
          </DialogHeader>
          {selectedApplication ? (
            <div className="space-y-5">
              <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Applicant
                  </p>
                  <p className="mt-1 font-medium">
                    {selectedApplication.applicant?.name || "Marketplace seller"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedApplication.applicant?.email || "Email unavailable"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Business Name
                  </p>
                  <p className="mt-1 font-medium">
                    {selectedApplication.businessName}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Business Description
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">
                    {selectedApplication.businessDescription}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground sm:col-span-2">
                  Submitted {formatDate(selectedApplication.createdAt)}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileImage className="size-4 text-primary" />
                  <h3 className="font-medium">Verification Document</h3>
                </div>
                {getSafeDocumentUrl(selectedApplication.nidOrDocument) ? (
                  <a
                    href={getSafeDocumentUrl(selectedApplication.nidOrDocument) || undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-lg border bg-muted"
                  >
                    <Image
                      src={getSafeDocumentUrl(selectedApplication.nidOrDocument) || ""}
                      alt={`${selectedApplication.businessName} verification document`}
                      width={900}
                      height={600}
                      unoptimized
                      className="max-h-[420px] w-full object-contain"
                    />
                  </a>
                ) : (
                  <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                    No previewable verification document was provided.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() =>
                    setAction({
                      kind: "reject",
                      seller: mergeSellerRows(
                        selectedApplication.status,
                        [selectedApplication],
                        [],
                      )[0],
                    })
                  }
                >
                  Reject Application
                </Button>
                <Button
                  type="button"
                  onClick={() =>
                    setAction({
                      kind: "approve",
                      seller: mergeSellerRows(
                        selectedApplication.status,
                        [selectedApplication],
                        [],
                      )[0],
                    })
                  }
                >
                  Approve Seller
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={selectedSeller !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedSeller(null)
            setSellerDetails(null)
            setSellerDetailsError("")
          }
        }}
      >
        <DialogContent className="max-h-[88vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedSeller?.businessName || selectedSeller?.name || "Seller details"}
            </DialogTitle>
            <DialogDescription>
              Seller listings and order sales.
            </DialogDescription>
          </DialogHeader>
          {isLoadingSellerDetails ? (
            <div className="space-y-3">
              <Skeleton className="h-16 rounded-lg" />
              <Skeleton className="h-52 rounded-lg" />
            </div>
          ) : sellerDetailsError ? (
            <p role="alert" className="text-sm text-destructive">
              {sellerDetailsError}
            </p>
          ) : sellerDetails ? (
            <div className="space-y-6">
              <section className="space-y-2">
                <h3 className="font-semibold">
                  Listings ({sellerDetails.listings.length})
                </h3>
                {sellerDetails.listings.length ? (
                  <div className="overflow-x-auto rounded-lg border">
                    <Table className="min-w-[600px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Listing</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Created</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sellerDetails.listings.map((listing) => (
                          <TableRow key={listing._id}>
                            <TableCell className="max-w-72 truncate font-medium">
                              {listing.title}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={listing.status} />
                            </TableCell>
                            <TableCell className="tabular-nums">
                              {amountFormatter.format(listing.price)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-muted-foreground">
                              {formatDate(listing.createdAt)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    This seller has no listings.
                  </p>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="font-semibold">
                  Sales ({sellerDetails.sales.length})
                </h3>
                {sellerDetails.sales.length ? (
                  <div className="overflow-x-auto rounded-lg border">
                    <Table className="min-w-[700px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order</TableHead>
                          <TableHead>Buyer</TableHead>
                          <TableHead>Listing</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sellerDetails.sales.map((sale) => (
                          <TableRow key={sale._id}>
                            <TableCell className="font-medium">
                              #{sale._id.slice(-6).toUpperCase()}
                            </TableCell>
                            <TableCell>
                              {sale.buyer?.name || "Marketplace buyer"}
                            </TableCell>
                            <TableCell className="max-w-48 truncate">
                              {sale.listingSnapshot?.title || "Listing"}
                            </TableCell>
                            <TableCell className="tabular-nums">
                              {amountFormatter.format(sale.amount)}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                <StatusBadge status={sale.paymentStatus} />
                                <StatusBadge status={sale.status} />
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    This seller has no sales.
                  </p>
                )}
              </section>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !isMutating) {
            setAction(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{actionTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {actionDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isMutating}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isMutating}
              variant={
                action?.kind === "reject" || action?.kind === "suspend"
                  ? "destructive"
                  : "default"
              }
              onClick={(event) => {
                event.preventDefault()
                void confirmSellerAction()
              }}
            >
              {isMutating ? "Saving..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// seller data আসার আগে table row skeleton দেখানো হয়।
function SellerTableSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-3 p-4" aria-busy="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </CardContent>
    </Card>
  )
}
