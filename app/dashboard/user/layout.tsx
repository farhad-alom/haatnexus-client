"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  DashboardShellSkeleton,
} from "@/components/dashboard/DashboardShell";

const userRoles: Array<"user" | "seller" | "admin"> = ["user"];
const sellerApplicationRoles: Array<"user" | "seller" | "admin"> = [
  "user",
  "seller",
];

// শুধু user ভূমিকার জন্য buyer dashboard খোলা হয়।
export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const allowedRoles =
    pathname === "/dashboard/user/become-seller"
      ? sellerApplicationRoles
      : userRoles;

  return (
    <RequireRole
      allowedRoles={allowedRoles}
      loading={<DashboardShellSkeleton role="user" />}
    >
      <DashboardShell role="user">{children}</DashboardShell>
    </RequireRole>
  );
}
