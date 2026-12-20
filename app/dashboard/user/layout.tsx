"use client";

import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  DashboardShellSkeleton,
} from "@/components/dashboard/DashboardShell";

const allowedRoles: Array<"user" | "seller" | "admin"> = ["user"];

// শুধু user ভূমিকার জন্য buyer dashboard খোলা হয়।
export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole
      allowedRoles={allowedRoles}
      loading={<DashboardShellSkeleton role="user" />}
    >
      <DashboardShell role="user">{children}</DashboardShell>
    </RequireRole>
  );
}
