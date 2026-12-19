"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { authClient } from "@/lib/auth-client";

// ক্রেতা ড্যাশবোর্ড ওভারভিউ
export default function UserDashboardOverviewPage() {
  const { data: session } = authClient.useSession();
  const firstName = (session?.user?.name || "Member").trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-6">
      {/* স্বাগতম ও অ্যাকশন বার */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
            Welcome back, {firstName}
          </h2>
          <p className="text-sm text-muted-foreground">
            Track your recent orders, saved wishlist items, and verified seller reviews.
          </p>
        </div>
        <Link
          href="/listings"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Browse Listings
        </Link>
      </section>

      {/* স্ট্যাট কার্ড */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Active Orders</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-primary">Orders will appear here</span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Saved Wishlist</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-muted-foreground">Save items while browsing</span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Reviews Written</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-muted-foreground">Verified purchase reviews</span>
        </div>
      </section>

      {/* সাম্প্রতিক অর্ডার কার্ড */}
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-2 border-b border-border px-6 py-4">
          <h3 className="text-base font-semibold text-foreground">Recent Orders</h3>
          <Link
            href="/dashboard/user/orders"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all orders
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-foreground">No orders yet</p>
          <p className="text-xs text-muted-foreground">
            Your recent marketplace purchases and delivery statuses will show up here.
          </p>
        </div>
      </section>
    </div>
  );
}
