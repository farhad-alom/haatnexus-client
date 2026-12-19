"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, Clock, ShoppingBag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface SellerStatusViewProps {
  status?: string | null;
}

// pending বা rejected বিক্রেতার জন্য স্ট্যাটাস পেজ
export function SellerStatusView({ status }: SellerStatusViewProps) {
  const isRejected = status === "rejected";

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-xl border-border bg-card shadow-sm">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-10 text-center sm:px-10">
          <div
            className={
              isRejected
                ? "flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive"
                : "flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
            }
          >
            {isRejected ? (
              <AlertCircle className="h-7 w-7" />
            ) : (
              <Clock className="h-7 w-7" />
            )}
          </div>

          <span
            className={
              isRejected
                ? "rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"
                : "rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"
            }
          >
            {isRejected ? "Seller Verification Rejected" : "Seller Application Pending"}
          </span>

          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground sm:text-3xl">
            {isRejected
              ? "Your seller account was not approved"
              : "Your seller account is under review"}
          </h2>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            {isRejected
              ? "Your seller application was rejected by the moderation team. You can still browse and buy items as a buyer or return to the marketplace."
              : "Our admin team is reviewing your seller storefront details. Once approved, you will get full access to create and manage listings."}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/dashboard/user"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Go to Buyer Dashboard</span>
            </Link>

            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Marketplace</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
