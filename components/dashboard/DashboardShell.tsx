"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, type ReactNode } from "react"
import { ArrowLeft, LogOut, Menu, Store } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  dashboardMenu,
  type DashboardMenuItem,
  type DashboardRole,
} from "@/lib/dashboard-menu"
import { authClient } from "@/lib/auth-client"
import { NotificationsBell } from "@/components/shared/NotificationsBell"

interface DashboardShellProps {
  role: DashboardRole
  children: ReactNode
}

interface DashboardSessionUser {
  name?: string | null
  image?: string | null
  sellerStatus?: string | null
}

const UNAPPROVED_SELLER_HREFS = new Set([
  "/dashboard/seller",
  "/dashboard/notifications",
  "/dashboard/seller/purchases",
])

// pending/rejected seller হলে শুধু ব্যবহারযোগ্য লিংকগুলো দেখানো হয়।
function getVisibleMenuItems(
  role: DashboardRole,
  sellerStatus?: string | null
): DashboardMenuItem[] {
  const items = dashboardMenu[role]
  if (role === "seller" && sellerStatus !== "approved") {
    return items.filter((item) => UNAPPROVED_SELLER_HREFS.has(item.href))
  }
  return items
}

// ভূমিকা অনুযায়ী সাইডবারে দেখানো নাম নির্ধারণ করা হয়।
function getDashboardLabel(role: DashboardRole): string {
  if (role === "seller") {
    return "Seller Dashboard"
  }
  if (role === "admin") {
    return "Admin Dashboard"
  }
  return "Buyer Dashboard"
}

// নাম থেকে প্রোফাইলের fallback আদ্যক্ষর তৈরি করা হয়।
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0] || "HN").slice(0, 2).toUpperCase()
}

// বর্তমান URL-এর সঙ্গে সবচেয়ে নির্দিষ্ট মেনু আইটেম মেলানো হয়।
function getCurrentItem(
  pathname: string,
  items: DashboardMenuItem[]
): DashboardMenuItem | undefined {
  const matches = items.filter((item) => {
    if (item.label === "Overview") {
      return pathname === item.href
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`)
  })

  return matches.sort(
    (first, second) => second.href.length - first.href.length
  )[0]
}

// লিংকগুলো দিয়ে ভূমিকা-ভিত্তিক মেনু তৈরি করা হয়।
function DashboardNavigation({
  role,
  menuItems,
  pathname,
  onNavigate,
}: {
  role: DashboardRole
  menuItems: DashboardMenuItem[]
  pathname: string
  onNavigate?: () => void
}) {
  const currentItem = getCurrentItem(pathname, menuItems)
  const compact = role !== "admin"

  return (
    <nav
      aria-label={`${getDashboardLabel(role)} navigation`}
      className={`min-h-0 flex-1 overflow-y-auto ${compact ? "p-2" : "p-4"}`}
    >
      <ul className="flex flex-col gap-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentItem?.href === item.href

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary dark:bg-primary/25 dark:text-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                } ${compact ? "gap-2 px-2 text-xs" : "text-sm"}`}
              >
                <Icon className={`shrink-0 ${compact ? "size-4" : "size-5"}`} />
                <span>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// সাইডবারের নিচে বাজারে ফেরার লিংক ও লগআউট রাখা হয়।
function DashboardSidebarFooter({
  onLogout,
  onNavigate,
  compact = false,
}: {
  onLogout: () => void
  onNavigate?: () => void
  compact?: boolean
}) {
  return (
    <div
      className={`mt-auto flex flex-col gap-1 border-t border-sidebar-border pt-4 ${compact ? "p-2" : "p-4"}`}
    >
      <Link
        href="/"
        onClick={onNavigate}
        className={`flex h-11 items-center gap-3 rounded-lg px-3 font-medium text-sidebar-foreground hover:bg-sidebar-accent ${compact ? "gap-2 px-2 text-xs" : "text-sm"}`}
      >
        <ArrowLeft className="size-5" />
        <span>Back to Marketplace</span>
      </Link>
      <button
        type="button"
        onClick={onLogout}
        className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium text-destructive hover:bg-destructive/10 ${compact ? "gap-2 px-2 text-xs" : "text-sm"}`}
      >
        <LogOut className="size-5" />
        <span>Logout</span>
      </button>
    </div>
  )
}

// ডেস্কটপ সাইডবারের ব্র্যান্ড ও নেভিগেশন দেখানো হয়।
function DesktopSidebar({
  role,
  menuItems,
  pathname,
  onLogout,
}: {
  role: DashboardRole
  menuItems: DashboardMenuItem[]
  pathname: string
  onLogout: () => void
}) {
  return (
    <aside
      className={`sticky top-0 hidden h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex ${role === "admin" ? "w-44" : "w-40"}`}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-2">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Store className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">HaatNexus</p>
          <p className="truncate text-xs text-muted-foreground">
            {getDashboardLabel(role)}
          </p>
        </div>
      </div>
      <DashboardNavigation role={role} menuItems={menuItems} pathname={pathname} />
      <DashboardSidebarFooter onLogout={onLogout} compact={role !== "admin"} />
    </aside>
  )
}

// সেশন লোড হওয়ার সময় ড্যাশবোর্ডের কাঠামোর skeleton দেখানো হয়।
export function DashboardShellSkeleton({ role }: { role: DashboardRole }) {
  return (
    <div className="flex min-h-svh bg-background">
      <aside
        className={`hidden shrink-0 flex-col border-r border-border bg-card lg:flex ${role === "admin" ? "w-44" : "w-40"}`}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-2">
          <Skeleton className="size-9 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
          {dashboardMenu[role].slice(0, 6).map((item) => (
            <Skeleton key={item.href} className="h-11 w-full rounded-lg" />
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex h-16 min-w-0 items-center justify-between gap-3 border-b border-border bg-card px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="size-9 rounded-md lg:hidden" />
            <div className="min-w-0 space-y-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="hidden h-9 w-28 rounded-full sm:block" />
          </div>
        </header>
        <main className="p-4 pb-10 sm:p-6 lg:p-8">
          <div className="dashboard-content mx-auto w-full max-w-[1600px] space-y-6 lg:space-y-8">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <div className="grid gap-4 md:grid-cols-3 md:gap-6">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

// নির্বাচিত ভূমিকার responsive dashboard shell দেখানো হয়।
export function DashboardShell({ role, children }: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { data: session } = authClient.useSession()

  const user = session?.user as DashboardSessionUser | undefined
  const userName = user?.name?.trim() || "Member"
  const menuItems = getVisibleMenuItems(role, user?.sellerStatus)
  const currentItem = getCurrentItem(pathname, menuItems)
  const pageTitle = currentItem?.label || "Overview"
  const dashboardLabel = getDashboardLabel(role)

  // সেশন বন্ধ করে লগইন পেজে ফেরত পাঠানো হয়।
  async function handleLogout() {
    try {
      await authClient.signOut()
      toast.success("Logged out successfully.")
      router.push("/login")
    } catch {
      toast.error("Could not log out. Please try again.")
    }
  }

  return (
    <div className="flex min-h-svh bg-background">
      <DesktopSidebar
        role={role}
        menuItems={menuItems}
        pathname={pathname}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open dashboard menu"
                className="size-10 shrink-0 lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="size-4" />
              </Button>
              <SheetContent side="left" className="w-64 p-0 lg:hidden">
                <SheetHeader className="border-b border-sidebar-border px-4 py-4 text-left">
                  <SheetTitle className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <Store className="size-5" />
                    </span>
                    <span className="flex flex-col items-start">
                      <span>HaatNexus</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {dashboardLabel}
                      </span>
                    </span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex min-h-0 flex-1 flex-col">
                  <DashboardNavigation
                    role={role}
                    menuItems={menuItems}
                    pathname={pathname}
                    onNavigate={() => setMobileMenuOpen(false)}
                  />
                  <DashboardSidebarFooter
                    compact={role !== "admin"}
                    onNavigate={() => setMobileMenuOpen(false)}
                    onLogout={() => {
                      setMobileMenuOpen(false)
                      void handleLogout()
                    }}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <h1 className="truncate font-heading text-lg font-semibold text-foreground">
                {pageTitle}
              </h1>
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 text-xs text-muted-foreground sm:text-sm"
              >
                <span>{dashboardLabel}</span>
                <span aria-hidden="true">&gt;</span>
                <span className="truncate text-foreground">{pageTitle}</span>
              </nav>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <NotificationsBell />
            <div className="flex items-center gap-2 rounded-full border border-border bg-muted/40 p-1 sm:pr-3">
              <Avatar className="size-9">
                <AvatarImage src={user?.image || undefined} alt={userName} />
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">
                {userName}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Logout"
              title="Logout"
              onClick={handleLogout}
              className="size-10 h-10 text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto sm:px-3"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 pb-10 sm:p-6 lg:p-8">
          <div className="dashboard-content mx-auto w-full max-w-[1600px] space-y-6 lg:space-y-8 [&_[data-slot=card]]:shadow-sm">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
