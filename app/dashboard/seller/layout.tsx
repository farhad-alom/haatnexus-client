"use client";

import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  type DashboardMenuItem,
} from "@/components/dashboard/DashboardShell";
import { SellerStatusView } from "@/components/dashboard/SellerStatusView";
import { authClient } from "@/lib/auth-client";

interface SellerSessionUser {
  sellerStatus?: string | null;
}

const sellerMenuItems: DashboardMenuItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: "dashboard" },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: "listings" },
  { href: "/dashboard/seller/create-listing", label: "Create Listing", icon: "create-listing" },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: "sales" },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: "purchases" },
  { href: "/dashboard/seller/profile", label: "Profile", icon: "profile" },
];

// বিক্রেতা (seller) ড্যাশবোর্ড লেআউট — অনুমোদিত না হলে স্ট্যাটাস পেজ দেখানো হবে
export default function SellerDashboardLayout({ children }: { children: ReactNode }) {
  const { data: session } = authClient.useSession();
  const sellerUser = session?.user as SellerSessionUser | undefined;
  const isApproved = sellerUser?.sellerStatus === "approved";

  return (
    <RequireRole allowedRoles={["seller"]}>
      <DashboardShell dashboardTitle="Seller Dashboard" menuItems={sellerMenuItems}>
        {isApproved ? children : <SellerStatusView status={sellerUser?.sellerStatus} />}
      </DashboardShell>
    </RequireRole>
  );
}
