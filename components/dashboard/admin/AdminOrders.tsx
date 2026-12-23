"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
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
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusBadge } from "@/components/shared/StatusBadge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getAdminOrderDetails,
  getAdminOrders,
  refundAdminOrder,
  type AdminOrder,
  type AdminPage,
} from "@/lib/admin-dashboard-api"

const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const date = (value: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(value)
  )

// অর্ডার তালিকা, search, filters ও refund পরিচালনা করা হয়।
export function AdminOrders() {
  const [data, setData] = useState<AdminPage<AdminOrder> | null>(null)
  const [query, setQuery] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [payment, setPayment] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<AdminOrder | null>(null)
  const [refundTarget, setRefundTarget] = useState<AdminOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(query.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setLoading(true)
      setError("")
      getAdminOrders(search, status, payment, from, to, page, 20)
        .then((result) => {
          if (active) {
            setData(result)
            setError("")
          }
        })
        .catch((reason: unknown) => {
          if (active)
            setError(
              reason instanceof Error
                ? reason.message
                : "Could not load orders."
            )
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, status, payment, from, to, page, retry])

  async function showDetails(order: AdminOrder) {
    try {
      setSelected(await getAdminOrderDetails(order._id))
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : "Could not load order details."
      )
    }
  }

  async function refund() {
    if (!refundTarget) return
    setBusy(true)
    try {
      const result = await refundAdminOrder(refundTarget._id)
      const isProcessing =
        result.refundStatus === "processing" ||
        result.refundStatus === "initiated"
      toast.success(
        isProcessing
          ? result.message || "Refund is processing at the payment gateway."
          : "Refund confirmed. Order and listing were updated."
      )
      setRefundTarget(null)
      const next = await getAdminOrders(
        search,
        status,
        payment,
        from,
        to,
        page,
        20
      )
      setData(next)
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Refund failed.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Orders"
        description="Inspect order fulfillment, review buyer-seller transactions, and issue refunds when needed."
      />
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row">
          <div className="relative min-w-52 flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by order ID, buyer, or seller..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Select
            value={status || "all"}
            onValueChange={(value) => {
              const next = value || "all"
              setStatus(next === "all" ? "" : next)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-full lg:w-40">
              <SelectValue placeholder="Order: All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Order: All Statuses</SelectItem>
              {[
                "pending",
                "confirmed",
                "shipped",
                "delivered",
                "cancelled",
                "refunded",
              ].map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={payment || "all"}
            onValueChange={(value) => {
              const next = value || "all"
              setPayment(next === "all" ? "" : next)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-full lg:w-36">
              <SelectValue placeholder="Payment: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Payment: All</SelectItem>
              {["unpaid", "paid", "failed", "refunded"].map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            aria-label="Orders from date"
            type="date"
            className="w-full lg:w-40"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value)
              setPage(1)
            }}
          />
          <Input
            aria-label="Orders to date"
            type="date"
            className="w-full lg:w-40"
            value={to}
            onChange={(event) => {
              setTo(event.target.value)
              setPage(1)
            }}
          />
        </CardContent>
      </Card>
      <div className="overflow-hidden rounded-xl border bg-card">
        {error ? (
          <div className="p-4">
            <ErrorMessage
              title="Could not load orders"
              message={error}
              onRetry={() => setRetry((value) => value + 1)}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Listing</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }, (_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={9}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : data?.items.length ? (
                  data.items.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell>
                        <button
                          className="font-semibold text-primary hover:underline"
                          onClick={() => void showDetails(order)}
                        >
                          #{order._id.slice(-8).toUpperCase()}
                        </button>
                      </TableCell>
                      <TableCell>
                        {order.buyer?.name || order.buyer?.email || "Buyer"}
                      </TableCell>
                      <TableCell>
                        {order.seller?.name || order.seller?.email || "Seller"}
                      </TableCell>
                      <TableCell className="max-w-48 truncate">
                        {order.listingSnapshot.title}
                      </TableCell>
                      <TableCell className="font-semibold">
                        ৳ {money.format(order.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.paymentStatus} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>{date(order.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void showDetails(order)}
                          >
                            Details
                          </Button>
                          {order.paymentStatus === "paid" && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setRefundTarget(order)}
                            >
                              Refund
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        <div className="flex flex-col gap-2 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing {data?.items.length ? (page - 1) * 20 + 1 : 0}-
            {Math.min(page * 20, data?.total || 0)} of {data?.total || 0} orders
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1 || loading}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span className="px-2 py-1">
              {page} / {data?.totalPages || 1}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= (data?.totalPages || 1) || loading}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order details</DialogTitle>
            <DialogDescription>
              Order #{selected?._id.slice(-8).toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <p>Listing: {selected.listingSnapshot.title}</p>
              <p>Amount: ৳ {money.format(selected.amount)}</p>
              <p>
                Buyer:{" "}
                {selected.buyer?.name || selected.buyer?.email || "Buyer"}
              </p>
              <p>
                Seller:{" "}
                {selected.seller?.name || selected.seller?.email || "Seller"}
              </p>
              <p>
                Payment: <StatusBadge status={selected.paymentStatus} />
              </p>
              <p>
                Order: <StatusBadge status={selected.status} />
              </p>
              <p>Date: {date(selected.createdAt)}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={!!refundTarget}
        onOpenChange={(open) => {
          if (!open && !busy) setRefundTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refund this paid order?</AlertDialogTitle>
            <AlertDialogDescription>
              This sends a refund through the original payment gateway (Stripe or
              SSLCommerz) and updates the payment, order, and listing once
              confirmed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault()
                void refund()
              }}
            >
              {busy ? "Refunding..." : "Confirm refund"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
