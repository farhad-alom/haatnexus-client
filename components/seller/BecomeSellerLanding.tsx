"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Store,
  UserRoundCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface LandingSessionUser {
  role?: string | null;
  sellerStatus?: string | null;
}

// সেশনের ভূমিকা অনুযায়ী আবেদন বা নিজস্ব dashboard-এর লিংক নির্ধারণ করা হয়।
function getApplicationHref(user: LandingSessionUser | undefined): string {
  if (!user) {
    return "/login?callbackURL=%2Fdashboard%2Fuser%2Fbecome-seller";
  }
  if (user.role === "admin") {
    return "/dashboard/admin";
  }
  if (user.role === "seller") {
    return "/dashboard/seller";
  }
  return "/dashboard/user/become-seller";
}

// বাজারে বিক্রি শুরু করার নিয়ম ও আবেদনের লিংক দেখানো হয়।
export function BecomeSellerLanding() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as LandingSessionUser | undefined;
  const href = getApplicationHref(user);
  const actionLabel = !user
    ? "Log in to apply"
    : user.role === "seller"
      ? user.sellerStatus === "approved"
        ? "Open Seller Dashboard"
        : "View Application Status"
      : user.role === "admin"
        ? "Open Admin Dashboard"
        : "Start Seller Application";

  return (
    <main className="bg-background">
      <section className="border-b border-border bg-muted/40">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:items-center lg:px-8">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
              <ShieldCheck className="size-4" />
              Seller verification
            </span>
            <div className="space-y-4">
              <h1 className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                Give your pre-loved goods a new home.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Apply to sell on HaatNexus. Share your storefront details and a
                verification document; our team reviews applications before
                sellers can create listings.
              </p>
            </div>
            {isPending ? (
              <Skeleton className="h-10 w-48 rounded-lg" />
            ) : (
              <Link
                href={href}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {actionLabel}
                <ArrowRight className="size-4" />
              </Link>
            )}
            <p className="text-sm text-muted-foreground">
              Seller approval is required before you can publish listings.
            </p>
          </div>

          <Card className="rounded-2xl border border-border shadow-none">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Store className="size-6" />
              </div>
              <div className="space-y-2">
                <h2 className="font-heading text-2xl font-semibold">
                  A simple review process
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  We verify seller details to help make local buying and selling
                  more trustworthy.
                </p>
              </div>
              <ol className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    1
                  </span>
                  <span className="pt-1 text-sm">Share your business name and description.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    2
                  </span>
                  <span className="pt-1 text-sm">Upload a clear JPG or PNG verification document.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    3
                  </span>
                  <span className="pt-1 text-sm">Track your application in your dashboard.</span>
                </li>
              </ol>
              <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                <UserRoundCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <CheckCircle2 className="mr-1 inline size-3.5 text-primary" />
                  Your application details are used for seller verification.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
