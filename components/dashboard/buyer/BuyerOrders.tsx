"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpDown, Receipt, Search, ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { OrderActions } from "@/components/dashboard/buyer/OrderActions"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { EmptyState } from "@/components/shared/EmptyState"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { downloadBuyerReceipt, getBuyerOrders, getBuyerReviews, type BuyerOrder } from "@/lib/buyer-dashboard-api"
import { formatDate } from "@/components/dashboard/buyer/BuyerOverview"

const moneyFormatter = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 })

interface BuyerOrdersProps {
  ordersPath?: string
}

// buyer order list, search, filter এবং action দেখানো হয়।
export function BuyerOrders({
  ordersPath = "/dashboard/user/orders",
}: BuyerOrdersProps) {
  const isSellerPurchases = ordersPath.startsWith("/dashboard/seller/")
  const [orders, setOrders] = useState<BuyerOrder[] | null>(null)
  const [reviewedOrders, setReviewedOrders] = useState<Set<string>>(new Set())
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("newest")
  const [downloadingReceiptId, setDownloadingReceiptId] = useState("")

  const reload = useCallback(async () => {
    try {
      const [result, reviews] = await Promise.all([getBuyerOrders(), getBuyerReviews()])
      setError("")
      setOrders(result)
      setReviewedOrders(new Set(reviews.map((review) => review.orderId)))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load orders.")
    }
  }, [])

  // paid order-এর receipt download করে সফলতা বা error toast দেখানো হয়।
  async function downloadReceipt(orderId: string) {
    setDownloadingReceiptId(orderId)
    try {
      await downloadBuyerReceipt(orderId)
      toast.success("Receipt downloaded.")
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not download the receipt.")
    } finally {
      setDownloadingReceiptId("")
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void reload()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [reload, retry])

  const filteredOrders = useMemo(() => {
    if (!orders) {
      return []
    }
    return orders
      .filter((order) => {
        const matchesSearch =
          order.listingSnapshot.title.toLowerCase().includes(search.toLowerCase()) ||
          order._id.toLowerCase().includes(search.toLowerCase())
        return matchesSearch && (status === "all" || order.status === status)
      })
      .sort((first, second) =>
        sort === "oldest"
          ? new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime()
          : new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
      )
  }, [orders, search, sort, status])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={isSellerPurchases ? "Orders Placed as a Buyer" : "Purchase History"}
        description={
          isSellerPurchases
            ? "Items you have purchased from other HaatNexus sellers."
            : "Track delivery progress, confirm receipt, and review sellers."
        }
      />
      {error ? (
        <ErrorMessage title="Could not load your orders" message={error} onRetry={() => setRetry((value) => value + 1)} />
      ) : orders === null ? (
        <Card aria-busy="true">
          <CardContent className="space-y-4 p-5">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by Order ID or listing title..."
                  aria-label="Search order history"
                  className="pl-9"
                />
              </div>
              <Select value={status} onValueChange={(value) => setStatus(value || "all")}>
                <SelectTrigger aria-label="Filter by order status" className="w-full sm:w-44"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Awaiting Payment</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(value) => setSort(value || "newest")}>
                <SelectTrigger aria-label="Sort orders" className="w-full sm:w-40"><ArrowUpDown className="size-4" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
          {filteredOrders.length ? (
            <Card className="overflow-hidden p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Listing</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Order Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">#{order._id.slice(-6).toUpperCase()}</TableCell>
                      <TableCell className="min-w-52">
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {order.listingSnapshot.image ? <CatalogImage src={order.listingSnapshot.image} alt="" sizes="44px" /> : <ShoppingBag className="m-3 size-5 text-muted-foreground" />}
                          </div>
                          <span className="line-clamp-2 max-w-52 text-sm font-medium">{order.listingSnapshot.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium tabular-nums">৳ {moneyFormatter.format(order.amount)}</TableCell>
                      <TableCell><StatusBadge status={order.paymentStatus} /></TableCell>
                      <TableCell><StatusBadge status={order.status} /></TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                      <TableCell className="min-w-48 text-right">
                        <div className="flex flex-col items-end gap-2">
                          {order.paymentStatus === "paid" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={downloadingReceiptId === order._id}
                              onClick={() => void downloadReceipt(order._id)}
                            >
                              <Receipt className="size-4" />
                              {downloadingReceiptId === order._id ? "Preparing..." : "Download Receipt"}
                            </Button>
                          ) : null}
                          <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`${ordersPath}/${encodeURIComponent(order._id)}`} />}>View Details</Button>
                          <OrderActions
                            order={order}
                            onUpdated={() => void reload()}
                            compact
                            hasReview={reviewedOrders.has(order._id)}
                            showReviewAction={!isSellerPurchases}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title={orders.length ? "No matching orders" : "No orders yet"}
              description={orders.length ? "Try changing the search or status filter." : "Your purchases will appear here after you place an order."}
              action={orders.length ? undefined : <Button nativeButton={false} render={<Link href="/listings" />}>Browse listings</Button>}
            />
          )}
        </>
      )}
    </div>
  )
}
