"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Heart, MessageSquareText, PackageCheck, ShoppingBag, type LucideIcon } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { EmptyState } from "@/components/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getBuyerStats, type BuyerStats } from "@/lib/buyer-dashboard-api"

const moneyFormatter = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 })

interface SessionName {
  name?: string | null
}

// buyer overview-এর live stats, review এবং order দেখানো হয়।
export function BuyerOverview() {
  const { data: session } = authClient.useSession()
  const name = (session?.user as SessionName | undefined)?.name?.split(" ")[0] || "there"
  const [stats, setStats] = useState<BuyerStats | null>(null)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  const loadStats = useCallback(async () => {
    try {
      const result = await getBuyerStats()
      setError("")
      setStats(result)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load buyer stats.")
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStats()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadStats, retry])

  if (error) {
    return <ErrorMessage title="Could not load your overview" message={error} onRetry={() => setRetry((value) => value + 1)} />
  }
  if (!stats) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-14 w-full max-w-xl" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Welcome back, ${name}`}
        description="Here is a snapshot of your orders, spending, and saved marketplace finds."
        action={{ label: "Browse Listings", href: "/listings", icon: <ShoppingBag className="size-4" /> }}
      />
      <section aria-label="Buyer statistics" className="grid gap-4 md:grid-cols-3">
        <StatTile icon={PackageCheck} label="Total Orders" value={String(stats.totalOrders)} note="All purchases" />
        <StatTile icon={ShoppingBag} label="Total Amount Spent" value={`৳ ${moneyFormatter.format(stats.totalAmountSpent)}`} note="Paid orders" />
        <StatTile icon={Heart} label="Wishlist Items" value={String(stats.wishlistCount)} note="Saved marketplace items" />
      </section>
      <section className="grid items-start gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between border-b">
            <CardTitle>Recent Orders</CardTitle>
            <Button nativeButton={false} variant="link" render={<Link href="/dashboard/user/orders" />}>Manage all orders</Button>
          </CardHeader>
          <CardContent className="p-0">
            {stats.recentOrders.length ? (
              <div className="divide-y">
                {stats.recentOrders.map((order) => (
                  <Link key={order._id} href={`/dashboard/user/orders/${order._id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-muted/40">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <ShoppingBag className="size-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-sm font-medium">{order.listingSnapshot.title}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">৳ {moneyFormatter.format(order.amount)}</span>
                      <StatusBadge status={order.status} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState icon={ShoppingBag} title="No recent orders" description="Orders you place will appear here." action={<Button nativeButton={false} render={<Link href="/listings" />}>Browse listings</Button>} />
            )}
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b">
            <CardTitle>Recent Reviews</CardTitle>
            <Button nativeButton={false} variant="link" render={<Link href="/dashboard/user/reviews" />}>View all</Button>
          </CardHeader>
          <CardContent className="p-0">
            {stats.recentReviews.length ? (
              <div className="divide-y">
                {stats.recentReviews.map((review) => (
                  <div key={review._id} className="space-y-2 px-5 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-sm font-semibold">{review.listing?.title || "Verified purchase"}</p>
                      <span className="shrink-0 text-xs font-semibold text-amber-700">★ {review.rating}.0</span>
                    </div>
                    <p className="line-clamp-2 text-sm text-muted-foreground">{review.comment}</p>
                    <p className="text-xs text-muted-foreground">Reviewed {formatDate(review.createdAt)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={MessageSquareText} title="No reviews yet" description="Share feedback after an order is delivered." />
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function StatTile({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: LucideIcon
  label: string
  value: string
  note: string
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-5">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-heading text-2xl font-semibold tabular-nums">{value}</p>
          <p className="text-xs text-muted-foreground">{note}</p>
        </div>
        <span className="rounded-full bg-primary/10 p-2 text-primary"><Icon className="size-4" /></span>
      </CardContent>
    </Card>
  )
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value))
}
