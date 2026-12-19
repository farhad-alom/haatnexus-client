"use client";

import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  type DashboardMenuItem,
} from "@/components/dashboard/DashboardShell";

const userMenuItems: DashboardMenuItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: "dashboard" },
  { href: "/dashboard/user/orders", label: "My Orders", icon: "orders" },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: "reviews" },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: "wishlist" },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: "become-seller" },
  { href: "/dashboard/user/profile", label: "Profile", icon: "profile" },
];

// ক্রেতা (user) ড্যাশবোর্ড লেআউট
export default function UserDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole allowedRoles={["user"]}>
      <DashboardShell dashboardTitle="Buyer Dashboard" menuItems={userMenuItems}>
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
