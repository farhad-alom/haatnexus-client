import { Package } from "lucide-react"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

// seller overview-তে প্রকৃত তথ্য না আসা পর্যন্ত খালি মান দেখানো হয়।
export default function SellerDashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Seller Overview"
        description="Manage your listings, track sales, and monitor your marketplace activity."
        action={{
          label: "Create Listing",
          href: "/dashboard/seller/listings/create",
        }}
      />

      <section
        aria-label="Seller statistics"
        className="grid gap-4 md:grid-cols-3"
      >
        <StatCard
          label="Active Listings"
          value="—"
          note="Approved items in your store"
        />
        <StatCard label="Total Sales" value="৳—" note="Sales revenue" />
        <StatCard
          label="Seller Rating"
          value="—"
          note="Based on verified reviews"
        />
      </section>

      <Card className="rounded-xl border border-border shadow-none">
        <CardHeader className="border-b border-border">
          <CardTitle>Recent Sales</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty className="min-h-48 border-0">
            <EmptyMedia variant="icon">
              <Package />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>No recent sales</EmptyTitle>
              <EmptyDescription>
                Your sales activity will appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    </div>
  )
}
