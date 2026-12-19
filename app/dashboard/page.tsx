"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageLoader } from "@/components/shared/PageLoader";
import { authClient } from "@/lib/auth-client";

interface SessionUserRole {
  role?: string | null;
}

// রোল অনুযায়ী সঠিক ড্যাশবোর্ডে রিডাইরেক্ট করার পেজ
export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) {
      return;
    }

    const user = session?.user as SessionUserRole | undefined;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }

    if (user.role === "seller") {
      router.replace("/dashboard/seller");
      return;
    }

    router.replace("/dashboard/user");
  }, [isPending, session, router]);

  return <PageLoader />;
}
