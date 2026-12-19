"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface SellerUser {
  businessName?: string | null;
}

// বিক্রেতা ড্যাশবোর্ড ওভারভিউ
export default function SellerDashboardOverviewPage() {
  const { data: session } = authClient.useSession();
  const seller = session?.user as SellerUser | undefined;
  const storeName = seller?.businessName || "Your Storefront";

  return (
    <div className="flex flex-col gap-6">
      {/* স্টোরফ্রন্ট হেডার ও ক্রিয়েট বাটন */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
            {storeName}
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your pre-owned inventory, track buyer orders, and monitor payouts.
          </p>
        </div>
        <Link
          href="/dashboard/seller/create-listing"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Create Listing</span>
        </Link>
      </section>

      {/* বিক্রেতার স্ট্যাট কার্ড */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Active Listings</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-primary">Approved items in store</span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Total Sales</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            $0.00
          </span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400">
            0 completed orders
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Seller Rating</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            —
          </span>
          <span className="text-xs text-muted-foreground">Based on verified reviews</span>
        </div>
      </section>
    </div>
  );
}
