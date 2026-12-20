import { Users } from "lucide-react";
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

// admin overview-তে খালি পরিসংখ্যান ও application state দেখানো হয়।
export default function AdminDashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Marketplace Operations"
        description="Review seller applications, moderate listings, and monitor transactions."
        action={{
          label: "Review Sellers",
          href: "/dashboard/admin/sellers",
        }}
      />

      <section
        aria-label="Marketplace statistics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard label="Pending Sellers" value="—" note="Awaiting review" />
        <StatCard label="Listings in Review" value="—" note="Moderation queue" />
        <StatCard label="Paid Orders (30d)" value="—" note="Platform orders" />
        <StatCard label="Transaction Volume" value="৳—" note="Verified payments" />
      </section>

      <Card className="rounded-xl border border-border shadow-none">
        <CardHeader className="border-b border-border">
          <CardTitle>Pending Seller Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty className="min-h-48 border-0">
            <EmptyMedia variant="icon">
              <Users />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>No pending applications</EmptyTitle>
              <EmptyDescription>
                Seller applications will appear here when available.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    </div>
  );
}
