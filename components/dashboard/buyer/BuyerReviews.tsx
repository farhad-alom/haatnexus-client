"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { MessageSquareText, Star } from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  getBuyerOrders,
  getBuyerReviews,
  submitBuyerReview,
  type BuyerOrder,
  type BuyerReview,
} from "@/lib/buyer-dashboard-api"
import { formatDate } from "@/components/dashboard/buyer/BuyerOverview"

// delivered এবং review না হওয়া order-গুলো review-এর জন্য বাছাই করা হয়।
export function BuyerReviews() {
  const router = useRouter()
  const [reviews, setReviews] = useState<BuyerReview[] | null>(null)
  const [orders, setOrders] = useState<BuyerOrder[]>([])
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState("")
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const autoOpenedOrderId = useRef("")

  const loadData = useCallback(async () => {
    try {
      const [buyerReviews, buyerOrders] = await Promise.all([
        getBuyerReviews(),
        getBuyerOrders(),
      ])
      setError("")
      setReviews(buyerReviews)
      setOrders(buyerOrders)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load reviews.")
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadData, retry])

  const reviewedOrderIds = useMemo(
    () => new Set((reviews || []).map((review) => review.orderId)),
    [reviews],
  )
  const reviewableOrders = useMemo(
    () => orders.filter((order) => order.status === "delivered" && !reviewedOrderIds.has(order._id)),
    [orders, reviewedOrderIds],
  )
  const selectedOrder = reviewableOrders.find((order) => order._id === selectedOrderId)

  useEffect(() => {
    if (!reviews || orders.length === 0) {
      return
    }
    const orderId = new URLSearchParams(window.location.search).get("orderId")
    if (!orderId) {
      autoOpenedOrderId.current = ""
      return
    }
    if (
      orderId === autoOpenedOrderId.current ||
      !reviewableOrders.some((order) => order._id === orderId)
    ) {
      return
    }
    const timeout = window.setTimeout(() => {
      // review submit-এর পর একই URL query থেকে dialog আবার খোলা ঠেকানো হয়।
      autoOpenedOrderId.current = orderId
      setSelectedOrderId(orderId)
      setDialogOpen(true)
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [orders, reviewableOrders, reviews])

  async function handleSubmit() {
    if (!selectedOrderId || !comment.trim() || comment.trim().length > 500) {
      toast.error("Choose a delivered order and enter a comment up to 500 characters.")
      return
    }
    setIsSubmitting(true)
    try {
      await submitBuyerReview(selectedOrderId, rating, comment.trim())
      toast.success("Your review was submitted.")
      setDialogOpen(false)
      setComment("")
      await loadData()
      router.replace("/dashboard/user/reviews")
    } catch (submitError) {
      toast.error(submitError instanceof Error ? submitError.message : "Could not submit review.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (error) {
    return <ErrorMessage title="Could not load reviews" message={error} onRetry={() => setRetry((value) => value + 1)} />
  }
  if (!reviews) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-14 w-full max-w-xl" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Submitted Seller Reviews"
        description="Feedback you have shared on delivered purchases helps keep HaatNexus trustworthy."
      />
      {reviewableOrders.length ? (
        <Button id="write-review" onClick={() => {
          setSelectedOrderId(reviewableOrders[0]._id)
          setDialogOpen(true)
        }}>
          <MessageSquareText className="size-4" /> Write a Review
        </Button>
      ) : null}
      {reviews.length ? (
        <div className="max-w-4xl space-y-4">
          {reviews.map((review) => {
            const order = orders.find((item) => item._id === review.orderId)
            const title = review.listing?.title || order?.listingSnapshot.title || "Purchased listing"
            return (
              <Card key={review._id}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start gap-3">
                    <Avatar className="size-12 rounded-lg">
                      {order?.listingSnapshot.image ? <AvatarImage src={order.listingSnapshot.image} alt="" /> : null}
                      <AvatarFallback className="rounded-lg"><MessageSquareText className="size-5" /></AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="line-clamp-1 font-semibold">{title}</h2>
                          <p className="text-xs text-muted-foreground">Verified Purchase · Order #{review.orderId.slice(-6).toUpperCase()}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                          <Star className="size-3 fill-current" /> {review.rating}.0
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm leading-6">{review.comment}</p>
                  <p className="border-t pt-3 text-xs text-muted-foreground">Submitted on {formatDate(review.createdAt)} · Verified Purchase</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={MessageSquareText}
          title="No reviews submitted"
          description="After an order is delivered, you can share your experience here."
          action={reviewableOrders.length ? <Button onClick={() => {
            setSelectedOrderId(reviewableOrders[0]._id)
            setDialogOpen(true)
          }}>Review a purchase</Button> : undefined}
        />
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Write a seller review</DialogTitle>
            <DialogDescription>Review a delivered order. One review is allowed per order.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={selectedOrderId} onValueChange={(value) => setSelectedOrderId(value || "")}>
              <SelectTrigger aria-label="Select delivered order" className="w-full"><SelectValue placeholder="Choose a delivered purchase" /></SelectTrigger>
              <SelectContent>
                {reviewableOrders.map((order) => (
                  <SelectItem key={order._id} value={order._id}>{order.listingSnapshot.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedOrder ? <p className="text-sm text-muted-foreground">Order #{selectedOrder._id.slice(-6).toUpperCase()}</p> : null}
            <div className="space-y-2">
              <p className="text-sm font-medium">Your rating</p>
              <div className="flex gap-1" role="group" aria-label="Rating from one to five stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Button key={value} type="button" variant="ghost" size="icon" aria-label={`${value} stars`} aria-pressed={rating === value} onClick={() => setRating(value)}>
                    <Star className={`size-5 ${value <= rating ? "fill-amber-400 text-amber-500" : "text-muted-foreground"}`} />
                  </Button>
                ))}
              </div>
            </div>
            <Textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} placeholder="Share your experience (max 500 characters)" rows={4} />
            <p className="text-right text-xs text-muted-foreground">{comment.length}/500</p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="button" disabled={isSubmitting || !selectedOrderId || !comment.trim()} onClick={() => void handleSubmit()}>
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
