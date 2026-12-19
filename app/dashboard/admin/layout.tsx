"use client";

import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  type DashboardMenuItem,
} from "@/components/dashboard/DashboardShell";

const adminMenuItems: DashboardMenuItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: "dashboard" },
  { href: "/dashboard/admin/users", label: "Users", icon: "users" },
  { href: "/dashboard/admin/sellers", label: "Sellers", icon: "sellers" },
  { href: "/dashboard/admin/listings", label: "Listings", icon: "listings" },
  { href: "/dashboard/admin/categories", label: "Categories", icon: "categories" },
  { href: "/dashboard/admin/orders", label: "Orders", icon: "orders" },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: "transactions" },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: "reviews" },
];

// অ্যাডমিন (admin) ড্যাশবোর্ড লেআউট
export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole allowedRoles={["admin"]}>
      <DashboardShell dashboardTitle="Admin Dashboard" menuItems={adminMenuItems}>
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
