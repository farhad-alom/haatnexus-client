"use client";

import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  DashboardShellSkeleton,
} from "@/components/dashboard/DashboardShell";

const allowedRoles: Array<"user" | "seller" | "admin"> = ["admin"];

// শুধু admin ভূমিকার জন্য admin dashboard খোলা হয়।
export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole
      allowedRoles={allowedRoles}
      loading={<DashboardShellSkeleton role="admin" />}
    >
      <DashboardShell role="admin">{children}</DashboardShell>
    </RequireRole>
  );
}
