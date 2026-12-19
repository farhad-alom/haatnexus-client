"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  CreditCard,
  FolderTree,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type DashboardIconName =
  | "dashboard"
  | "orders"
  | "reviews"
  | "wishlist"
  | "become-seller"
  | "profile"
  | "listings"
  | "create-listing"
  | "sales"
  | "purchases"
  | "users"
  | "sellers"
  | "categories"
  | "transactions";

export interface DashboardMenuItem {
  href: string;
  label: string;
  icon: DashboardIconName;
}

interface DashboardShellProps {
  dashboardTitle: string;
  menuItems: DashboardMenuItem[];
  children: ReactNode;
}

interface SessionUserInfo {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

const iconMap: Record<DashboardIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  orders: ShoppingBag,
  reviews: Star,
  wishlist: Heart,
  "become-seller": Store,
  profile: User,
  listings: Package,
  "create-listing": PlusCircle,
  sales: TrendingUp,
  purchases: Receipt,
  users: Users,
  sellers: ShieldCheck,
  categories: FolderTree,
  transactions: CreditCard,
};

// নামের আদ্যক্ষর বের করার হেল্পার
function getInitials(name?: string | null): string {
  const parts = (name || "HN").trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

// সব রোলের জন্য শেয়ার্ড ড্যাশবোর্ড শেল (সাইডবার + হেডার + মেইন এরিয়া)
export function DashboardShell({
  dashboardTitle,
  menuItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  const { data: session } = authClient.useSession();
  const currentUser = session?.user as SessionUserInfo | undefined;

  // বর্তমান অ্যাক্টিভ মেনু আইটেম বের করা
  const activeItem =
    menuItems.find((item) => item.href === pathname) ||
    menuItems.find(
      (item, index) => index > 0 && pathname.startsWith(`${item.href}/`)
    ) ||
    menuItems[0];

  const currentPageTitle = activeItem?.label || "Overview";

  // লগআউট হ্যান্ডলার
  async function handleLogout() {
    try {
      await authClient.signOut();
      setMobileOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  }

  // লিংক অ্যাক্টিভ কিনা চেক
  function isLinkActive(href: string, index: number): boolean {
    if (index === 0) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  // ডেস্কটপ ও মোবাইল উভয় সাইডবারের ভেতরের নেভিগেশন
  function renderSidebarNav(onNavigate?: () => void, collapsed = false) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex flex-col">
          {/* ব্র্যান্ড হেডার */}
          <div
            className={cn(
              "flex items-center border-b border-border py-4",
              collapsed ? "justify-center px-2" : "justify-between px-5"
            )}
          >
            <Link
              href="/"
              onClick={onNavigate}
              title="HaatNexus"
              className="flex items-center gap-2.5"
            >
              <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
                <rect width="36" height="36" rx="10" fill="#0F5C5C" />
                <path
                  d="M9 14.5L18 9L27 14.5V25.5C27 26.3284 26.3284 27 25.5 27H10.5C9.67157 27 9 26.3284 9 25.5V14.5Z"
                  stroke="#FAF8F4"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 27V19.5H22V27"
                  stroke="#FAF8F4"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="12" r="3.5" fill="#D97706" stroke="#0F5C5C" strokeWidth="1.5" />
              </svg>
              {!collapsed ? (
                <div className="flex flex-col">
                  <span className="font-[family-name:var(--font-heading)] text-base font-bold tracking-tight text-foreground">
                    Haat<span className="text-primary">Nexus</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{dashboardTitle}</span>
                </div>
              ) : null}
            </Link>
          </div>

          {/* নেভিগেশন লিংক তালিকা */}
          <nav className="flex flex-col gap-1 p-3" aria-label={dashboardTitle}>
            {menuItems.map((item, index) => {
              const Icon = iconMap[item.icon];
              const active = isLinkActive(item.href, index);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors",
                    collapsed ? "justify-center px-2" : "gap-3 px-3.5",
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed ? <span>{item.label}</span> : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* নিচের ফুটার লিংক (মার্কেটপ্লেস + লগআউট) */}
        <div className="flex flex-col gap-1 border-t border-border p-3">
          <Link
            href="/"
            onClick={onNavigate}
            title={collapsed ? "Back to Marketplace" : undefined}
            aria-label="Back to Marketplace"
            className={cn(
              "flex items-center rounded-lg py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              collapsed ? "justify-center px-2" : "gap-3 px-3.5"
            )}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>Back to Marketplace</span> : null}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            aria-label="Logout"
            className={cn(
              "flex w-full items-center rounded-lg py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10",
              collapsed ? "justify-center px-2" : "gap-3 px-3.5"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>Logout</span> : null}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* ডেস্কটপ সাইডবার */}
      <aside
        className={cn(
          "sticky top-0 h-screen shrink-0 border-r border-border bg-card transition-all duration-200 max-lg:hidden",
          desktopCollapsed ? "w-20" : "w-64"
        )}
      >
        {renderSidebarNav(undefined, desktopCollapsed)}
      </aside>

      {/* ডান পাশের মেইন কলাম */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* টপ হেডার */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-card px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            {/* ডেস্কটপ সাইডবার টগল বাটন */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              aria-label={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="max-lg:hidden"
            >
              {desktopCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>

            {/* মোবাইল মেনু শীট ট্রিগার */}
            <div className="lg:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <Button variant="outline" size="icon" aria-label="Open dashboard menu">
                      <Menu className="h-5 w-5" />
                    </Button>
                  }
                />
                <SheetContent side="left" className="w-72 p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>{dashboardTitle}</SheetTitle>
                  </SheetHeader>
                  {renderSidebarNav(() => setMobileOpen(false))}
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex flex-col">
              <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold text-foreground sm:text-xl">
                {currentPageTitle}
              </h1>
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 text-xs text-muted-foreground"
              >
                <span>{dashboardTitle}</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-medium text-primary">{currentPageTitle}</span>
              </nav>
            </div>
          </div>

          {/* প্রোফাইল ও লগআউট অ্যাকশন */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Notifications (coming soon)"
              title="Notifications — reserved slot"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 py-1 pr-3 pl-1">
              <Avatar size="default">
                {currentUser?.image ? (
                  <AvatarImage
                    src={currentUser.image}
                    alt={currentUser.name || "Member avatar"}
                  />
                ) : null}
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {getInitials(currentUser?.name)}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-32 truncate text-sm font-medium text-foreground max-sm:hidden">
                {currentUser?.name || "Member"}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              aria-label="Logout"
              className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              <span className="max-sm:hidden">Logout</span>
            </Button>
          </div>
        </header>

        {/* মূল কন্টেন্ট এরিয়া */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
