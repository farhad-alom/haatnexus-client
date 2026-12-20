"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DashboardShellSkeleton } from "@/components/dashboard/DashboardShell";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard-menu";

interface SessionUserRole {
  role?: string | null;
}

// সাইন ইন করা ভূমিকার overview route-এ পাঠানো হয়।
export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as SessionUserRole | undefined;
  const role = user?.role;
  const skeletonRole =
    role === "admin" || role === "seller" ? role : "user";

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    router.replace(getDashboardPath(role));
  }, [isPending, role, router, user]);

  return <DashboardShellSkeleton role={skeletonRole} />;
}
