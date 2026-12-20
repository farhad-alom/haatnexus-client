import { ShoppingBag } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

// ক্রেতার ড্যাশবোর্ডে খালি পরিসংখ্যান ও অর্ডার state দেখানো হয়।
export default function UserDashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Welcome back"
        description="Track your orders, saved wishlist items, and reviews."
        action={{ label: "Browse Listings", href: "/listings" }}
      />

      <section
        aria-label="Buyer statistics"
        className="grid gap-4 md:grid-cols-3"
      >
        <StatCard label="Active Orders" value="—" note="Orders in progress" />
        <StatCard label="Saved Wishlist" value="—" note="Saved marketplace items" />
        <StatCard label="Reviews Written" value="—" note="Verified purchase reviews" />
      </section>

      <Card className="rounded-xl border border-border shadow-none">
        <CardHeader className="border-b border-border">
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty className="min-h-48 border-0">
            <EmptyMedia variant="icon">
              <ShoppingBag />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>No recent orders</EmptyTitle>
              <EmptyDescription>
                Orders you place will appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    </div>
  );
}
