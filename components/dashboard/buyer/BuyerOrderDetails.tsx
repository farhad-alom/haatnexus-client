"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Circle, PackageCheck, Receipt } from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { OrderActions } from "@/components/dashboard/buyer/OrderActions"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { EmptyState } from "@/components/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getBuyerOrder,
  getBuyerReviews,
  downloadBuyerReceipt,
  type BuyerOrder,
} from "@/lib/buyer-dashboard-api"
import { formatDate } from "@/components/dashboard/buyer/BuyerOverview"

const moneyFormatter = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 })

// order state history-কে chronology অনুযায়ী timeline-এ দেখানো হয়।
function OrderTimeline({ order }: { order: BuyerOrder }) {
  const events = [...order.statusHistory].sort(
    (first, second) => new Date(first.date).getTime() - new Date(second.date).getTime(),
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Order Status Timeline</CardTitle>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">Placed {formatDate(order.createdAt)}</p>
      </CardHeader>
      <CardContent>
        {events.length ? (
          <ol className="space-y-0">
            {events.map((event, index) => (
              <li key={`${event.status}-${event.date}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                {index < events.length - 1 ? <span className="absolute top-7 left-3.5 h-full w-px bg-border" /> : null}
                <span className="z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  {event.status === "shipped" ? <PackageCheck className="size-4" /> : <CheckCircle2 className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-medium">{formatStatus(event.status)}</p>
                    <time className="text-xs text-muted-foreground">{formatTimelineDate(event.date)}</time>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{timelineDescription(event.status)}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState icon={Circle} title="No timeline updates" description="Order status changes will appear here." />
        )}
      </CardContent>
    </Card>
  )
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function timelineDescription(status: string) {
  if (status === "pending") return "Order created and awaiting payment."
  if (status === "confirmed") return "Payment is verified and the order is confirmed."
  if (status === "shipped") return "The seller has shipped your item."
  if (status === "delivered") return "The order was marked as delivered."
  if (status === "cancelled") return "The order was cancelled."
  return "The order was refunded."
}

function formatTimelineDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value))
}

// একটি buyer order-এর সম্পূর্ণ details, timeline এবং action দেখানো হয়।
interface BuyerOrderDetailsProps {
  orderId: string
  ordersPath?: string
}

export function BuyerOrderDetails({
  orderId,
  ordersPath = "/dashboard/user/orders",
}: BuyerOrderDetailsProps) {
  const isSellerPurchases = ordersPath.startsWith("/dashboard/seller/")
  const [order, setOrder] = useState<BuyerOrder | null>(null)
  const [hasReview, setHasReview] = useState(false)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [isDownloadingReceipt, setIsDownloadingReceipt] = useState(false)

  const reload = useCallback(async () => {
    try {
      const [result, reviews] = await Promise.all([
        getBuyerOrder(orderId),
        getBuyerReviews(),
      ])
      setError("")
      setOrder(result)
      setHasReview(reviews.some((review) => review.orderId === orderId))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load order details.")
    }
  }, [orderId])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void reload()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [reload, retry])

  // শুধু paid order-এর authenticated receipt browser-এ download করা হয়।
  async function downloadReceipt() {
    setIsDownloadingReceipt(true)
    try {
      await downloadBuyerReceipt(orderId)
      toast.success("Receipt downloaded.")
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not download the receipt.")
    } finally {
      setIsDownloadingReceipt(false)
    }
  }

  if (error) {
    return <ErrorMessage title="Could not load order" message={error} onRetry={() => setRetry((value) => value + 1)} />
  }
  if (!order) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-2/3" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <DashboardPageHeader title={`Order #${order._id.slice(-6).toUpperCase()}`} description="Order details, payment summary, and delivery progress." />
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} variant="outline" render={<Link href={ordersPath} />}>
            <ArrowLeft className="size-4" /> Back to My Orders
          </Button>
          {order.paymentStatus === "paid" ? (
            <Button type="button" variant="outline" disabled={isDownloadingReceipt} onClick={() => void downloadReceipt()}>
              <Receipt className="size-4" /> Download Receipt
            </Button>
          ) : null}
          <OrderActions
            order={order}
            onUpdated={() => void reload()}
            hasReview={hasReview}
            showReviewAction={!isSellerPurchases}
          />
        </div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <OrderTimeline order={order} />
          <Card>
            <CardHeader><CardTitle>Listing Details</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row">
              <div className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-muted">
                {order.listingSnapshot.image ? <CatalogImage src={order.listingSnapshot.image} alt="" sizes="112px" /> : <PackageCheck className="m-10 size-8 text-muted-foreground" />}
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">{order.listingSnapshot.title}</h3>
                <p className="text-sm text-muted-foreground">Order placed {formatDate(order.createdAt)}</p>
                <p className="text-xl font-semibold">৳ {moneyFormatter.format(order.amount)}</p>
                <Button nativeButton={false} variant="link" className="h-auto p-0" render={<Link href={`/listings/${encodeURIComponent(order.listingId)}`} />}>View original listing</Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Seller Information</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <p className="font-medium">Seller</p>
              <p className="text-sm text-muted-foreground">Seller reference: {order.sellerId}</p>
              <p className="text-xs text-muted-foreground">The order API does not include public seller profile details.</p>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Payment Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between gap-4 text-sm"><span>Item Price</span><span>৳ {moneyFormatter.format(order.amount)}</span></div>
              <Separator />
              <div className="flex items-center justify-between gap-3"><span className="font-semibold">Payment Status</span><StatusBadge status={order.paymentStatus} /></div>
              <div className="text-xs text-muted-foreground">Payment method details are available in your payment history.</div>
              {order.paymentStatus === "paid" ? (
                <Button type="button" variant="outline" className="w-full" disabled={isDownloadingReceipt} onClick={() => void downloadReceipt()}>
                  <Receipt className="size-4" /> Download Receipt
                </Button>
              ) : null}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Shipping Address</CardTitle></CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}</p>
              <p>{order.shippingAddress.phone}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
