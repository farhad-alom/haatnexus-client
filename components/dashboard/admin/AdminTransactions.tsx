"use client"

import { useEffect, useMemo, useState } from "react"
import { CreditCard, Search } from "lucide-react"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { Card, CardContent } from "@/components/ui/card"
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
import { getAdminPayments, type AdminPayment } from "@/lib/admin-dashboard-api"

const bdt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})
const date = (value: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(value)
  )

// transaction ledger, filters এবং platform revenue দেখানো হয়।
export function AdminTransactions() {
  const [payments, setPayments] = useState<AdminPayment[]>([])
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true)
      setError("")
      getAdminPayments()
        .then(setPayments)
        .catch((reason: unknown) =>
          setError(
            reason instanceof Error
              ? reason.message
              : "Could not load transactions."
          )
        )
        .finally(() => setLoading(false))
    }, 0)
    return () => window.clearTimeout(timer)
  }, [retry])
  const rows = useMemo(
    () =>
      payments.filter((item) => {
        const text =
          `${item.transactionId} ${item.orderId} ${item.buyer?.name || ""} ${item.buyer?.email || ""} ${item.seller?.name || ""} ${item.seller?.email || ""}`.toLowerCase()
        return (
          text.includes(search.toLowerCase()) &&
          (status === "all" || item.status === status)
        )
      }),
    [payments, search, status]
  )
  const revenue = payments
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.amount, 0)
  const pending = payments
    .filter((item) => item.status === "pending")
    .reduce((sum, item) => sum + item.amount, 0)
  const refunded = payments
    .filter((item) => item.status === "refunded")
    .reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Transactions"
        description="Monitor platform revenue, payment statuses (Stripe & SSLCommerz), failed attempts, and issued refunds in BDT."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Total Platform Revenue", value: revenue, icon: CreditCard },
          { title: "Pending Settlements", value: pending, icon: CreditCard },
          { title: "Refunded Volume", value: refunded, icon: CreditCard },
        ].map((stat) => (
          <Card
            key={stat.title}
            className={`h-full ${
              stat.title === "Total Platform Revenue"
                ? "border-primary/30 bg-primary/5"
                : ""
            }`}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                <span>{stat.title}</span>
                <stat.icon className="size-4" />
              </div>
              <p className="mt-3 text-2xl font-bold">
                ৳ {bdt.format(stat.value)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.title === "Total Platform Revenue"
                  ? `${payments.filter((item) => item.status === "paid").length} paid transactions`
                  : `${payments.filter((item) => item.status === (stat.title === "Pending Settlements" ? "pending" : "refunded")).length} transactions`}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by Transaction ID, Order ID, buyer, or seller..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Select
            value={status}
            onValueChange={(value) => setStatus(value || "all")}
          >
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {["paid", "pending", "failed", "refunded"].map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <div className="overflow-hidden rounded-xl border bg-card">
        {error ? (
          <div className="p-4">
            <ErrorMessage
              title="Could not load transactions"
              message={error}
              onRetry={() => setRetry((value) => value + 1)}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }, (_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={8}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : rows.length ? (
                  rows.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="font-semibold">
                        {item.transactionId}
                      </TableCell>
                      <TableCell>
                        #{item.orderId.slice(-8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        {item.buyer?.name || item.buyer?.email || "Buyer"}
                      </TableCell>
                      <TableCell>
                        {item.seller?.name || item.seller?.email || "Seller"}
                      </TableCell>
                      <TableCell className="font-semibold">
                        ৳ {bdt.format(item.amount)}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {(item.currency || "usd") === "bdt"
                            ? `Paid via ${item.method === "sslcommerz" ? "SSLCommerz" : "BDT"}`
                            : `${usd.format((item.chargeAmountMinor || 0) / 100)} charged by Stripe`}
                        </span>
                      </TableCell>
                      <TableCell>
                        {(item.method || "stripe") === "sslcommerz"
                          ? "SSLCommerz"
                          : "Stripe"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell>{date(item.createdAt)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No transactions found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        <div className="border-t px-4 py-3 text-sm">
          Showing {rows.length} of {payments.length} transactions
        </div>
      </div>
    </div>
  )
}
