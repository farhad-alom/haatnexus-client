"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PageLoader } from "@/components/shared/PageLoader";
import { authClient } from "@/lib/auth-client";

type AllowedRole = "user" | "seller" | "admin";

interface RequireRoleProps {
  allowedRoles: AllowedRole[];
  children: ReactNode;
}

interface SessionUserRole {
  role?: string | null;
}

// নির্দিষ্ট রোল ছাড়া ড্যাশবোর্ড রুট সুরক্ষিত রাখার গার্ড কম্পোনেন্ট
export function RequireRole({ allowedRoles, children }: RequireRoleProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as SessionUserRole | undefined;
  const userRole = (user?.role || "user") as AllowedRole;
  const isAuthorized = Boolean(user && allowedRoles.includes(userRole));

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!allowedRoles.includes(userRole)) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, userRole, allowedRoles, router]);

  if (isPending || !isAuthorized) {
    return <PageLoader />;
  }

  return <>{children}</>;
}
