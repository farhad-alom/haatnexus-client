"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts"
import { ArrowUpRight, Package, Plus, Store, Truck, type LucideIcon } from "lucide-react"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  getSellerProfile,
  getSellerStats,
  type SellerProfile,
  type SellerStats,
} from "@/lib/seller-dashboard-api"

const moneyFormatter = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 })

const revenueConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
} satisfies ChartConfig

const ordersConfig = {
  orders: { label: "Orders", color: "var(--chart-2)" },
} satisfies ChartConfig

const listingConfig = {
  active: { label: "Active", color: "var(--chart-1)" },
  sold: { label: "Sold", color: "var(--chart-3)" },
  pending: { label: "Pending", color: "var(--chart-2)" },
} satisfies ChartConfig

interface SellerOverviewData {
  stats: SellerStats
  profile: SellerProfile
}

// ছয় মাসের trend label ছোট করে chart-এ দেখানো হয়।
function formatMonth(month: string): string {
  const date = new Date(`${month}-01T00:00:00.000Z`)
  return new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(date)
}

// তারিখ নিরাপদভাবে seller dashboard-এ দেখানো হয়।
function formatOrderDate(value: string): string {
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

// seller-এর statistics, recent orders ও trend chart দেখানো হয়।
export function SellerOverview() {
  const [data, setData] = useState<SellerOverviewData | null>(null)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  const loadOverview = useCallback(async () => {
    try {
      const [stats, profile] = await Promise.all([
        getSellerStats(),
        getSellerProfile(),
      ])
      setError("")
      setData({ stats, profile })
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your seller overview.",
      )
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOverview()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadOverview, retry])

  if (error) {
    return (
      <ErrorMessage
        title="Could not load seller overview"
        message={error}
        onRetry={() => setRetry((value) => value + 1)}
      />
    )
  }

  if (!data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-24 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  const { profile, stats } = data
  const listingData = [
    { status: "active", value: stats.listingsByStatus.active },
    { status: "sold", value: stats.listingsByStatus.sold },
    { status: "pending", value: stats.listingsByStatus.pending },
  ]
  const listingTotal = listingData.reduce((total, item) => total + item.value, 0)
  const greetingName = profile.name.trim() || "Seller"

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <Avatar className="size-12">
            <AvatarImage src={profile.profileImage || undefined} alt={greetingName} />
            <AvatarFallback>{greetingName.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">Welcome back, {greetingName}</h2>
              <Badge variant="secondary">Verified Seller</Badge>
            </div>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {profile.businessName || "Your storefront"}
              {profile.address ? ` · ${profile.address}` : ""}
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/dashboard/seller/listings/create" />}>
            <Plus className="size-4" />
            Create Listing
          </Button>
        </CardContent>
      </Card>

      <section aria-label="Seller statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Active Listings" value={stats.listingsByStatus.active} note="Live on marketplace" icon={Store} />
        <StatCard label="Pending Listings" value={stats.listingsByStatus.pending} note="Awaiting admin review" icon={Package} />
        <StatCard label="Sold Listings" value={stats.listingsByStatus.sold} note="Successfully sold" icon={Package} />
        <StatCard label="Orders Received" value={stats.totalOrdersReceived} note="All orders for your listings" icon={ArrowUpRight} />
        <StatCard label="Total Sales Revenue" value={`৳ ${moneyFormatter.format(stats.totalSalesRevenue)}`} note="Paid orders" icon={ArrowUpRight} />
        <StatCard label="Pending Shipments" value={stats.pendingShipments} note="Action needed in My Sales" icon={Truck} />
      </section>

      <section aria-label="Sales trends" className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
            <p className="text-sm text-muted-foreground">Paid sales over the last six months</p>
          </CardHeader>
          <CardContent>
            <ChartContainer config={revenueConfig} className="h-[240px] w-full aspect-auto">
              <BarChart data={stats.monthlyRevenueTrend}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickFormatter={formatMonth} tickLine={false} axisLine={false} />
                <YAxis hide />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => formatMonth(String(value))}
                      formatter={(value) => `৳ ${moneyFormatter.format(Number(value))}`}
                    />
                  }
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={5} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Orders</CardTitle>
            <p className="text-sm text-muted-foreground">Orders received over the last six months</p>
          </CardHeader>
          <CardContent>
            <ChartContainer config={ordersConfig} className="h-[240px] w-full aspect-auto">
              <BarChart data={stats.monthlyOrderTrend}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickFormatter={formatMonth} tickLine={false} axisLine={false} />
                <YAxis hide allowDecimals={false} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => formatMonth(String(value))}
                    />
                  }
                />
                <Bar dataKey="orders" fill="var(--color-orders)" radius={5} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Listing Status Distribution</CardTitle>
            <p className="text-sm text-muted-foreground">{listingTotal} listings across available statuses</p>
          </div>
          <Button nativeButton={false} variant="link" render={<Link href="/dashboard/seller/listings" />}>
            Manage listings
          </Button>
        </CardHeader>
        <CardContent>
          {listingTotal ? (
            <ChartContainer config={listingConfig} className="mx-auto h-[280px] w-full max-w-xl aspect-auto">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
                <Pie data={listingData} dataKey="value" nameKey="status" innerRadius={55} outerRadius={88} paddingAngle={2}>
                  {listingData.map((item) => (
                    <Cell key={item.status} fill={`var(--color-${item.status})`} />
                  ))}
                </Pie>
                <ChartLegend content={<ChartLegendContent nameKey="status" />} />
              </PieChart>
            </ChartContainer>
          ) : (
            <EmptyState
              icon={Package}
              title="No listings to chart"
              description="Listing status totals will appear after you create a listing."
              action={<Button nativeButton={false} render={<Link href="/dashboard/seller/listings/create" />}>Create Listing</Button>}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle>Recent Orders Received</CardTitle>
          <Button nativeButton={false} variant="link" render={<Link href="/dashboard/seller/sales" />}>
            Open My Sales
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {stats.recentOrders.length ? (
            <div className="overflow-x-auto">
              <Table className="min-w-[680px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Listing</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentOrders.slice(0, 5).map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">#{order._id.slice(-6).toUpperCase()}</TableCell>
                      <TableCell>{order.buyer?.name || order.shippingAddress.name}</TableCell>
                      <TableCell className="max-w-56 truncate">{order.listingSnapshot.title}</TableCell>
                      <TableCell className="tabular-nums">৳ {moneyFormatter.format(order.amount)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <StatusBadge status={order.paymentStatus} />
                          <StatusBadge status={order.status} />
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{formatOrderDate(order.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              icon={Package}
              title="No recent sales"
              description="Your sales activity will appear here after a customer places an order."
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string
  value: string | number
  note: string
  icon: LucideIcon
}) {
  return (
    <Card>
      <CardContent className="flex min-w-0 items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tabular-nums">{value}</p>
          <p className="mt-2 text-xs text-muted-foreground">{note}</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </CardContent>
    </Card>
  )
}
