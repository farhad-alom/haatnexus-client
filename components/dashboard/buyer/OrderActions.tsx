"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2, Receipt, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  cancelBuyerOrder,
  deliverBuyerOrder,
  type BuyerOrder,
} from "@/lib/buyer-dashboard-api"

interface OrderActionsProps {
  order: BuyerOrder
  onUpdated: () => void
  compact?: boolean
  hasReview?: boolean
  showReviewAction?: boolean
}

// order state অনুযায়ী buyer-এর অনুমোদিত action দেখানো হয়।
export function OrderActions({
  order,
  onUpdated,
  compact = false,
  hasReview = false,
  showReviewAction = true,
}: OrderActionsProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)

  async function handleDeliver() {
    setIsUpdating(true)
    try {
      await deliverBuyerOrder(order._id)
      toast.success("Order marked as delivered.")
      onUpdated()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update order.")
    } finally {
      setIsUpdating(false)
    }
  }

  async function handleCancel() {
    setIsUpdating(true)
    try {
      await cancelBuyerOrder(order._id)
      toast.success("Order cancelled.")
      setCancelDialogOpen(false)
      onUpdated()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel order.")
    } finally {
      setIsUpdating(false)
    }
  }

  const canCancel = order.status === "pending" && order.paymentStatus === "unpaid"

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? "justify-end" : ""}`}>
      {order.status === "shipped" ? (
        <Button
          type="button"
          size="sm"
          disabled={isUpdating}
          onClick={() => void handleDeliver()}
        >
          {isUpdating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle2 className="size-4" />
          )}
          Mark Delivered
        </Button>
      ) : null}
      {showReviewAction && order.status === "delivered" && !hasReview ? (
        <Button
          nativeButton={false}
          size="sm"
          variant="secondary"
          render={
            <Link href={`/dashboard/user/reviews?orderId=${encodeURIComponent(order._id)}`} />
          }
        >
          Leave a Review
        </Button>
      ) : null}
      {order.paymentStatus === "paid" ? (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          title="Receipt downloads will be available in Phase 34."
          aria-label="Receipt coming in Phase 34"
          disabled
        >
          <Receipt className="size-4" />
        </Button>
      ) : null}
      {canCancel ? (
        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogTrigger
            render={
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isUpdating}
              />
            }
          >
            <XCircle className="size-4" />
            Cancel
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
              <AlertDialogDescription>
                This unpaid order will be cancelled. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep Order</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={isUpdating}
                onClick={(event) => {
                  event.preventDefault()
                  void handleCancel()
                }}
              >
                {isUpdating ? "Cancelling..." : "Cancel Order"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </div>
  )
}
