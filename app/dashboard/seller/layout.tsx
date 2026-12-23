"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import {
  DashboardShell,
  DashboardShellSkeleton,
} from "@/components/dashboard/DashboardShell";
import { SellerApplicationFlow } from "@/components/dashboard/SellerApplicationFlow";
import { authClient } from "@/lib/auth-client";

const allowedRoles: Array<"user" | "seller" | "admin"> = ["seller"];

interface SellerSessionUser {
  sellerStatus?: string | null;
}

// অনুমোদন না পাওয়া পর্যন্ত purchases বাদে বাকি seller পেজে status দেখানো হয়।
function SellerDashboardContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const user = session?.user as SellerSessionUser | undefined;
  const sellerStatus = user?.sellerStatus;
  const isPurchasesRoute =
    pathname === "/dashboard/seller/purchases" ||
    pathname.startsWith("/dashboard/seller/purchases/");

  if (sellerStatus !== "approved" && !isPurchasesRoute) {
    return <SellerApplicationFlow mode="seller" />;
  }

  return <>{children}</>;
}

// শুধু seller ভূমিকার জন্য seller dashboard খোলা হয়।
export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole
      allowedRoles={allowedRoles}
      loading={<DashboardShellSkeleton role="seller" />}
    >
      <DashboardShell role="seller">
        <SellerDashboardContent>{children}</SellerDashboardContent>
      </DashboardShell>
    </RequireRole>
  );
}
