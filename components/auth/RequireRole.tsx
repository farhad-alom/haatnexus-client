"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PageLoader } from "@/components/shared/PageLoader";
import { authClient } from "@/lib/auth-client";

type AllowedRole = "user" | "seller" | "admin";

interface RequireRoleProps {
  allowedRoles: AllowedRole[];
  children: ReactNode;
  loading?: ReactNode;
}

interface SessionUserRole {
  role?: string | null;
}

// 세션의 역할 값이 허용된 역할인지 확인한다.
function isAllowedRole(role: string | null | undefined): role is AllowedRole {
  return role === "user" || role === "seller" || role === "admin";
}

// নির্দিষ্ট রোল ছাড়া ড্যাশবোর্ড রুট সুরক্ষিত রাখার গার্ড কম্পোনেন্ট
export function RequireRole({
  allowedRoles,
  children,
  loading,
}: RequireRoleProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as SessionUserRole | undefined;
  const userRole = user?.role;
  const isAuthorized = Boolean(
    user && isAllowedRole(userRole) && allowedRoles.includes(userRole),
  );

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!isAllowedRole(userRole) || !allowedRoles.includes(userRole)) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, userRole, allowedRoles, router]);

  if (isPending || !isAuthorized) {
    return <>{loading || <PageLoader />}</>;
  }

  return <>{children}</>;
}
