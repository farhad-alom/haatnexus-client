"use client"

import { useCallback, useEffect, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import {
  Banknote,
  FolderTree,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
  type LucideIcon,
} from "lucide-react"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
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
import { getAdminStats, type AdminStats } from "@/lib/admin-dashboard-api"

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
})

const listingStatusKeys = ["active", "pending", "approved", "rejected", "sold"]

const monthlyTrendConfig = {
  listings: { label: "Listings", color: "var(--chart-1)" },
  orders: { label: "Orders", color: "var(--chart-2)" },
} satisfies ChartConfig

const revenueConfig = {
  revenue: { label: "Paid order amount", color: "var(--chart-3)" },
} satisfies ChartConfig

const listingStatusConfig = {
  active: { label: "Active", color: "var(--chart-1)" },
  pending: { label: "Pending", color: "var(--chart-2)" },
  approved: { label: "Approved", color: "var(--chart-3)" },
  rejected: { label: "Rejected", color: "var(--chart-4)" },
  sold: { label: "Sold", color: "var(--chart-5)" },
} satisfies ChartConfig

const categoryConfig = {
  listings: { label: "Listings", color: "var(--chart-4)" },
} satisfies ChartConfig

const applicationConfig = {
  approvals: { label: "Approvals", color: "var(--chart-2)" },
} satisfies ChartConfig

interface AdminOverviewCard {
  label: string
  value: number
  note: string
  icon: LucideIcon
}

// chart axis-এর month key ছোট label-এ রূপান্তর করা হয়।
function formatMonth(month: string): string {
  const date = new Date(`${month}-01T00:00:00.000Z`)
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(date)
}

// admin statistics এবং chart data লোড করা হয়।
export function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  const loadStats = useCallback(async () => {
    try {
      const result = await getAdminStats()
      setStats(result)
      setError("")
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load admin statistics.",
      )
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStats()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadStats, retry])

  if (error) {
    return (
      <ErrorMessage
        title="Could not load admin overview"
        message={error}
        onRetry={() => setRetry((value) => value + 1)}
      />
    )
  }

  if (!stats) {
    return <AdminOverviewSkeleton />
  }

  const cards: AdminOverviewCard[] = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      note: "Registered marketplace accounts",
      icon: Users,
    },
    {
      label: "Sellers",
      value: stats.totalSellers,
      note: "Pending and approved sellers",
      icon: ShieldCheck,
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      note: "All marketplace orders",
      icon: ShoppingBag,
    },
    {
      label: "Paid Order Amount",
      value: stats.totalRevenue,
      note: "Total amount from paid orders",
      icon: Banknote,
    },
    {
      label: "Active Listings",
      value: stats.listingsByStatus.active || 0,
      note: "Visible to buyers",
      icon: Package,
    },
    {
      label: "Pending Applications",
      value: stats.pendingSellerApplications,
      note: "Waiting for admin review",
      icon: FolderTree,
    },
  ]

  const monthlyTrends = stats.monthlyListingTrend.map((item, index) => ({
    month: item.month,
    listings: item.listings,
    orders: stats.monthlyOrderTrend[index]?.orders || 0,
  }))

  const listingStatusData = listingStatusKeys.map((status) => ({
    status,
    listings: stats.listingsByStatus[status] || 0,
  }))
  const hasListingStatuses = listingStatusData.some((item) => item.listings > 0)

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Marketplace Overview"
        description="Monitor marketplace activity, revenue, and seller applications."
      />

      <section
        aria-label="Marketplace statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {cards.map((card) => (
          <AdminStatCard key={card.label} {...card} />
        ))}
      </section>

      <section
        aria-label="Marketplace trends"
        className="grid gap-5 xl:grid-cols-2"
      >
        <Card>
          <CardHeader>
            <CardTitle>Monthly Listings and Orders</CardTitle>
            <p className="text-sm text-muted-foreground">
              Marketplace activity over the last six months
            </p>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={monthlyTrendConfig}
              className="h-[280px] w-full aspect-auto"
            >
              <LineChart data={monthlyTrends} margin={{ left: 8, right: 12 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis hide allowDecimals={false} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => formatMonth(String(value))}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  dataKey="listings"
                  type="monotone"
                  stroke="var(--color-listings)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  dataKey="orders"
                  type="monotone"
                  stroke="var(--color-orders)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
            <p className="text-sm text-muted-foreground">
              Paid order amounts over the last six months
            </p>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={revenueConfig}
              className="h-[280px] w-full aspect-auto"
            >
              <BarChart data={stats.monthlyRevenueTrend}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis hide />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => formatMonth(String(value))}
                      formatter={(value) =>
                        numberFormatter.format(Number(value))
                      }
                    />
                  }
                />
                <Bar
                  dataKey="revenue"
                  fill="var(--color-revenue)"
                  radius={5}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="Marketplace breakdowns"
        className="grid gap-5 xl:grid-cols-2"
      >
        <Card>
          <CardHeader>
            <CardTitle>Listing Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {hasListingStatuses ? (
              <ChartContainer
                config={listingStatusConfig}
                className="mx-auto h-[280px] w-full max-w-xl aspect-auto"
              >
                <PieChart>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent nameKey="status" hideLabel />
                    }
                  />
                  <Pie
                    data={listingStatusData}
                    dataKey="listings"
                    nameKey="status"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {listingStatusData.map((item) => (
                      <Cell
                        key={item.status}
                        fill={`var(--color-${item.status})`}
                      />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={<ChartLegendContent nameKey="status" />}
                  />
                </PieChart>
              </ChartContainer>
            ) : (
              <EmptyState
                icon={Package}
                title="No listings yet"
                description="Listing status totals will appear after listings are created."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Categories</CardTitle>
            <p className="text-sm text-muted-foreground">
              Categories ranked by listing count
            </p>
          </CardHeader>
          <CardContent>
            {stats.popularCategories.length ? (
              <ChartContainer
                config={categoryConfig}
                className="h-[280px] w-full aspect-auto"
              >
                <BarChart
                  data={stats.popularCategories}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="categoryName"
                    width={112}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                  />
                  <Bar
                    dataKey="listings"
                    fill="var(--color-listings)"
                    radius={5}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <EmptyState
                icon={FolderTree}
                title="No category data"
                description="Category counts will appear after listings are added."
              />
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Seller Application Approvals</CardTitle>
          <p className="text-sm text-muted-foreground">
            Approved applications over the last six months
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={applicationConfig}
            className="h-[260px] w-full aspect-auto"
          >
            <BarChart data={stats.sellerApplicationApprovalTrend}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide allowDecimals={false} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => formatMonth(String(value))}
                  />
                }
              />
              <Bar
                dataKey="approvals"
                fill="var(--color-approvals)"
                radius={5}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

// overview data আসার আগে chart ও statistics skeleton দেখানো হয়।
function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-80 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}

// overview-তে একটি statistic এবং তার আইকন দেখানো হয়।
function AdminStatCard({
  label,
  value,
  note,
  icon: Icon,
}: AdminOverviewCard) {
  return (
    <Card>
      <CardContent className="flex min-w-0 items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tabular-nums">
            {numberFormatter.format(value)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{note}</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </CardContent>
    </Card>
  )
}
