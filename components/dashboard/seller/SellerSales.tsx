"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { LoaderCircle, PackageCheck, Search, Truck } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
  getSellerPayments,
  getSellerSales,
  updateSellerOrderStatus,
  type SellerOrder,
  type SellerPayment,
} from "@/lib/seller-dashboard-api"

type DateFilter = "30" | "all"
type OrderStatusFilter =
  | "all"
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"
type PaymentStatusFilter = "all" | SellerPayment["status"]

const pageSize = 3
const orderMoneyFormatter = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 })
const usdMoneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

// payment currency অনুযায়ী আলাদা format দেখানো হয় (BDT ও USD কখনো যোগ হয় না)।
function formatSellerPaymentAmount(payment: SellerPayment): string {
  const currency = payment.currency || "usd"
  if (currency === "bdt") {
    return `৳ ${orderMoneyFormatter.format(payment.chargeAmountMinor / 100)}`
  }
  return usdMoneyFormatter.format(payment.chargeAmountMinor / 100)
}

// তারিখ নিরাপদভাবে table-এ দেখানো হয়।
function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

// নির্ধারিত সময়ের মধ্যে তৈরি order বা payment বাছাই করা হয়।
function matchesDate(value: string, filter: DateFilter): boolean {
  if (filter === "all") {
    return true
  }
  const createdAt = new Date(value).getTime()
  return Number.isFinite(createdAt) && createdAt >= Date.now() - 30 * 24 * 60 * 60 * 1000
}

// seller-এর order management এবং payment history দেখানো হয়।
export function SellerSales() {
  const [orders, setOrders] = useState<SellerOrder[] | null>(null)
  const [ordersError, setOrdersError] = useState("")
  const [payments, setPayments] = useState<SellerPayment[] | null>(null)
  const [paymentsError, setPaymentsError] = useState("")
  const [paymentsLoading, setPaymentsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("orders")
  const [search, setSearch] = useState("")
  const [orderStatus, setOrderStatus] = useState<OrderStatusFilter>("all")
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusFilter>("all")
  const [dateFilter, setDateFilter] = useState<DateFilter>("30")
  const [page, setPage] = useState(1)
  const [updatingOrderId, setUpdatingOrderId] = useState("")
  const [retry, setRetry] = useState(0)

  const loadOrders = useCallback(async () => {
    try {
      setOrdersError("")
      setOrders(await getSellerSales())
    } catch (requestError) {
      setOrdersError(
        requestError instanceof Error ? requestError.message : "Could not load sales.",
      )
    }
  }, [])

  const loadPayments = useCallback(async () => {
    setPaymentsLoading(true)
    setPaymentsError("")
    try {
      setPayments(await getSellerPayments())
    } catch (requestError) {
      setPaymentsError(
        requestError instanceof Error ? requestError.message : "Could not load payment history.",
      )
    } finally {
      setPaymentsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadOrders, retry])

  // payment history tab প্রথমবার খোলা হলে seller payment endpoint ডাকা হয়।
  function handleTabChange(value: string | null) {
    if (!value) {
      return
    }
    setActiveTab(value)
    if (value === "payments" && payments === null && !paymentsLoading) {
      void loadPayments()
    }
  }

  // shipment transition শেষ হলে sales data আবার server থেকে আনা হয়।
  async function handleOrderAction(order: SellerOrder, action: "ship" | "deliver") {
    setUpdatingOrderId(order._id)
    try {
      await updateSellerOrderStatus(order._id, action)
      toast.success(action === "ship" ? "Order marked as shipped." : "Order marked as delivered.")
      await loadOrders()
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not update this order.",
      )
    } finally {
      setUpdatingOrderId("")
    }
  }

  const filteredOrders = useMemo(() => {
    if (!orders) {
      return []
    }
    const query = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order._id.toLowerCase().includes(query) ||
        order.shippingAddress.name.toLowerCase().includes(query) ||
        order.listingSnapshot.title.toLowerCase().includes(query)
      return (
        matchesSearch &&
        (orderStatus === "all" || order.status === orderStatus) &&
        matchesDate(order.createdAt, dateFilter)
      )
    })
  }, [dateFilter, orderStatus, orders, search])

  const filteredPayments = useMemo(() => {
    if (!payments) {
      return []
    }
    const query = search.trim().toLowerCase()
    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        payment.orderId.toLowerCase().includes(query) ||
        payment.transactionId.toLowerCase().includes(query)
      return (
        matchesSearch &&
        (paymentStatus === "all" || payment.status === paymentStatus) &&
        matchesDate(payment.createdAt, dateFilter)
      )
    })
  }, [dateFilter, paymentStatus, payments, search])

  const currentRecords = activeTab === "orders" ? filteredOrders : filteredPayments
  const pageCount = Math.max(1, Math.ceil(currentRecords.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const firstVisiblePage = currentPage > pageCount - 1
    ? Math.max(1, pageCount - 1)
    : currentPage
  const visiblePages = Array.from(
    { length: Math.min(2, pageCount) },
    (_, index) => firstVisiblePage + index,
  )
  const visibleOrders = filteredOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const visiblePayments = filteredPayments.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  if (ordersError && orders === null) {
    return (
      <div className="space-y-6">
        <ErrorMessage
          title="Could not load sales"
          message={ordersError}
          onRetry={() => setRetry((value) => value + 1)}
        />
      </div>
    )
  }

  if (orders === null) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  const orderMap = new Map(orders.map((order) => [order._id, order]))
  const startRecord = currentRecords.length ? (currentPage - 1) * pageSize + 1 : 0
  const endRecord = Math.min(currentPage * pageSize, currentRecords.length)

  return (
    <div className="space-y-6">
      {ordersError ? (
        <ErrorMessage
          title="Could not refresh sales"
          message={ordersError}
          onRetry={() => void loadOrders()}
        />
      ) : null}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="gap-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <TabsList>
            <TabsTrigger value="orders">Orders Received</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
          </TabsList>
          <div className="flex gap-2 self-start sm:self-auto">
            <Select value={dateFilter} onValueChange={(value) => {
              setDateFilter((value || "30") as DateFilter)
              setPage(1)
            }}>
              <SelectTrigger aria-label="Filter by date" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Last 30 Days</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder={
                  activeTab === "orders"
                    ? "Search by Order ID, buyer name, or listing..."
                    : "Search by Order ID or transaction..."
                }
                aria-label="Search sales"
                className="pl-9"
              />
            </div>
            {activeTab === "orders" ? (
              <Select value={orderStatus} onValueChange={(value) => {
                setOrderStatus((value || "all") as OrderStatusFilter)
                setPage(1)
              }}>
                <SelectTrigger aria-label="Filter order status" className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="confirmed">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="pending">Awaiting Payment</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Select value={paymentStatus} onValueChange={(value) => {
                setPaymentStatus((value || "all") as PaymentStatusFilter)
                setPage(1)
              }}>
                <SelectTrigger aria-label="Filter payment status" className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        <TabsContent value="orders" className="mt-0">
          {visibleOrders.length ? (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <Table className="min-w-[900px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Listing</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Order Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleOrders.map((order) => (
                      <TableRow key={order._id}>
                        <TableCell className="font-medium">#{order._id.slice(-6).toUpperCase()}</TableCell>
                        <TableCell>
                          <div className="min-w-32">
                            <p className="font-medium">{order.shippingAddress.name}</p>
                            <p className="text-xs text-muted-foreground">Buyer #{order.buyerId.slice(-6).toUpperCase()}</p>
                          </div>
                        </TableCell>
                        <TableCell className="min-w-48 max-w-64">
                          <span className="line-clamp-2">{order.listingSnapshot.title}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-medium tabular-nums">৳ {orderMoneyFormatter.format(order.amount)}</TableCell>
                        <TableCell><StatusBadge status={order.paymentStatus} /></TableCell>
                        <TableCell><StatusBadge status={order.status} /></TableCell>
                        <TableCell className="whitespace-nowrap">{formatDate(order.createdAt)}</TableCell>
                        <TableCell className="min-w-40 text-right">
                          {order.status === "confirmed" || order.status === "shipped" ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={updatingOrderId === order._id}
                              onClick={() => void handleOrderAction(
                                order,
                                order.status === "confirmed" ? "ship" : "deliver",
                              )}
                            >
                              {updatingOrderId === order._id ? (
                                <LoaderCircle className="size-4 animate-spin" />
                              ) : order.status === "confirmed" ? (
                                <Truck className="size-4" />
                              ) : (
                                <PackageCheck className="size-4" />
                              )}
                              {order.status === "confirmed" ? "Mark as Shipped" : "Mark as Delivered"}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">Completed</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={Truck}
              title={orders.length ? "No matching orders" : "No sales yet"}
              description={
                orders.length
                  ? "Try changing the search, status, or date filters."
                  : "Orders for your active listings will appear here."
              }
            />
          )}
        </TabsContent>

        <TabsContent value="payments" className="mt-0">
          {paymentsLoading ? (
            <Card aria-busy="true">
              <CardContent className="space-y-4 p-5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          ) : paymentsError ? (
            <ErrorMessage title="Could not load payment history" message={paymentsError} onRetry={() => void loadPayments()} />
          ) : visiblePayments.length ? (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Listing</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visiblePayments.map((payment) => {
                      const order = orderMap.get(payment.orderId)
                      return (
                        <TableRow key={payment._id}>
                          <TableCell className="font-medium">
                            <Link className="hover:underline" href={`/dashboard/seller/purchases/${encodeURIComponent(payment.orderId)}`}>
                              #{payment.orderId.slice(-6).toUpperCase()}
                            </Link>
                          </TableCell>
                          <TableCell>{order?.shippingAddress.name || "Buyer"}</TableCell>
                          <TableCell className="max-w-56 truncate">{order?.listingSnapshot.title || "Listing"}</TableCell>
                          <TableCell className="whitespace-nowrap font-medium tabular-nums">
                            {formatSellerPaymentAmount(payment)}
                          </TableCell>
                          <TableCell><StatusBadge status={payment.status} /></TableCell>
                          <TableCell className="whitespace-nowrap">{formatDate(payment.createdAt)}</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={Search}
              title={payments?.length ? "No matching payments" : "No payment history"}
              description="Seller payment records from Stripe and SSLCommerz will appear here."
            />
          )}
        </TabsContent>

        {currentRecords.length ? (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Showing {startRecord}-{endRecord} of {currentRecords.length} {activeTab === "orders" ? "orders" : "payments"}
            </p>
            <Pagination className="mx-0 w-auto justify-end">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    aria-disabled={currentPage <= 1}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                    onClick={(event) => {
                      event.preventDefault()
                      setPage((current) => Math.max(1, current - 1))
                    }}
                  />
                </PaginationItem>
                {visiblePages.map((pageNumber) => (
                  <PaginationItem key={pageNumber}>
                    <PaginationLink
                      href="#"
                      isActive={pageNumber === currentPage}
                      onClick={(event) => {
                        event.preventDefault()
                        setPage(pageNumber)
                      }}
                    >
                      {pageNumber}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    aria-disabled={currentPage >= pageCount}
                    className={currentPage >= pageCount ? "pointer-events-none opacity-50" : ""}
                    onClick={(event) => {
                      event.preventDefault()
                      setPage((current) => Math.min(pageCount, current + 1))
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        ) : null}
      </Tabs>
    </div>
  )
}
