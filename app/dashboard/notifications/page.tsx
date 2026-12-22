"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  DashboardShell,
  DashboardShellSkeleton,
} from "@/components/dashboard/DashboardShell"
import { NotificationsCenter } from "@/components/dashboard/NotificationsCenter"
import { RequireRole } from "@/components/auth/RequireRole"
import type { DashboardRole } from "@/lib/dashboard-menu"
import { authClient } from "@/lib/auth-client"

interface NotificationsUser {
  role?: string | null
}

const allowedRoles: DashboardRole[] = ["user", "seller", "admin"]

// session-এর role অনুযায়ী shared dashboard shell-এ notification center দেখানো হয়।
function NotificationsRouteContent() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user as NotificationsUser | undefined
  const role: DashboardRole =
    user?.role === "admin" || user?.role === "seller" ? user.role : "user"

  useEffect(() => {
    if (!isPending && !user)
      router.replace("/login?callbackURL=%2Fdashboard%2Fnotifications")
  }, [isPending, router, user])

  if (isPending || !user) return <DashboardShellSkeleton role={role} />
  return (
    <DashboardShell role={role}>
      <NotificationsCenter role={role} />
    </DashboardShell>
  )
}

// যে কোনো authenticated ভূমিকার জন্য notifications route খোলা হয়।
export default function NotificationsPage() {
  return (
    <RequireRole
      allowedRoles={allowedRoles}
      loading={<DashboardShellSkeleton role="user" />}
    >
      <NotificationsRouteContent />
    </RequireRole>
  )
}
