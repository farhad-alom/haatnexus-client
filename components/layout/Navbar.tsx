"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface NavMenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SessionUserInfo {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  sellerStatus?: string | null;
}

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

// নামের প্রথম অংশ ও শেষ নামের আদ্যক্ষর দেখানোর হেল্পার
function getShortName(name?: string | null): string {
  const trimmed = (name || "Member").trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    return parts[0];
  }
  return `${parts[0]} ${parts[1][0]}.`;
}

// নামের আদ্যক্ষর (Avatar Fallback) বের করার হেল্পার
function getInitials(name?: string | null): string {
  const parts = (name || "HN").trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

// রোল অনুযায়ী ড্রপডাউন মেনু ও ব্যাজ ঠিক করার হেল্পার
function getRoleConfig(user: SessionUserInfo): {
  roleLabel: string;
  badgeText: string;
  badgeClassName: string;
  items: NavMenuItem[];
} {
  if (user.role === "admin") {
    return {
      roleLabel: "Admin Account",
      badgeText: "Admin",
      badgeClassName: "bg-secondary text-secondary-foreground",
      items: [
        { href: "/dashboard/admin", label: "Admin Dashboard", icon: ShieldCheck },
        { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
      ],
    };
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return {
      roleLabel: "Approved Seller",
      badgeText: "Seller",
      badgeClassName: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
      items: [
        { href: "/dashboard/seller", label: "Seller Dashboard", icon: Store },
        { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
        { href: "/dashboard/seller/orders", label: "My Orders", icon: ShoppingBag },
        { href: "/dashboard/seller/profile", label: "Profile Settings", icon: Settings },
      ],
    };
  }

  if (user.role === "seller") {
    return {
      roleLabel: "Seller (Pending)",
      badgeText: "Pending",
      badgeClassName: "bg-secondary text-secondary-foreground",
      items: [
        { href: "/dashboard/seller", label: "Seller Dashboard", icon: Store },
        { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
      ],
    };
  }

  return {
    roleLabel: "Buyer Account",
    badgeText: "Buyer",
    badgeClassName: "bg-primary/10 text-primary",
    items: [
      { href: "/dashboard/user", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
      { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
      { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
      { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
    ],
  };
}

// হেডার নেভিগেশন কম্পোনেন্ট (পাবলিক + লগইন করা অবস্থার মেনু)
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const currentUser = session?.user as SessionUserInfo | undefined;
  const roleConfig = currentUser ? getRoleConfig(currentUser) : null;

  // সার্চ সাবমিট হলে listings পেজে নিয়ে যাবে
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = search.trim();
    if (!value) {
      router.push("/listings");
      setOpen(false);
      return;
    }
    router.push(`/listings?search=${encodeURIComponent(value)}`);
    setOpen(false);
  };

  // লগআউট হ্যান্ডলার
  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  };

  // লিংক অ্যাক্টিভ কিনা চেক
  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Logo />

        {/* ডেস্কটপ নেভিগেশন */}
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                isActive(link.href) ? "text-primary" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* ডেস্কটপ সার্চ */}
        <form
          onSubmit={handleSearch}
          className="ml-auto hidden max-w-xs flex-1 md:block lg:max-w-sm"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search pre-owned goods..."
              className="h-10 rounded-full bg-muted/40 pl-9"
              aria-label="Search listings"
            />
          </div>
        </form>

        {/* ডেস্কটপ অথ অ্যাকশন: লগইন করা থাকলে বেল + প্রোফাইল ড্রপডাউন, নাহলে Login/Register */}
        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="h-10 w-36 animate-pulse rounded-full bg-muted" />
          ) : currentUser && roleConfig ? (
            <>
              {/* ভবিষ্যৎ নোটিফিকেশন বেলের রিজার্ভড জায়গা */}
              <button
                type="button"
                aria-label="Notifications (coming soon)"
                title="Notifications — reserved slot"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Bell className="h-4 w-4" />
                <span className="sr-only">Reserved notification slot</span>
              </button>

              {/* প্রোফাইল অ্যাভাটার ও রোল অনুযায়ী ড্রপডাউন মেনু */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 py-1 pr-3 pl-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <Avatar size="default">
                        {currentUser.image ? (
                          <AvatarImage
                            src={currentUser.image}
                            alt={currentUser.name || "Member avatar"}
                          />
                        ) : null}
                        <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                          {getInitials(currentUser.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="max-w-28 truncate">{getShortName(currentUser.name)}</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                  }
                />

                <DropdownMenuContent align="end" sideOffset={8} className="w-60 p-1.5">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5 px-2.5 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-primary">
                          {roleConfig.roleLabel}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            roleConfig.badgeClassName
                          )}
                        >
                          {roleConfig.badgeText}
                        </span>
                      </div>
                      {currentUser.email ? (
                        <span className="truncate text-xs font-normal text-muted-foreground">
                          {currentUser.email}
                        </span>
                      ) : null}
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    {roleConfig.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <DropdownMenuItem
                          key={item.href}
                          onClick={() => router.push(item.href)}
                          className="cursor-pointer gap-2.5 px-2.5 py-2"
                        >
                          <Icon className="h-4 w-4 text-primary" />
                          <span>{item.label}</span>
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    variant="destructive"
                    onClick={handleLogout}
                    className="cursor-pointer gap-2.5 px-2.5 py-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  router.push("/login");
                }}
              >
                Login
              </Button>
              <Button
                onClick={() => {
                  router.push("/register");
                }}
              >
                Register
              </Button>
            </>
          )}
        </div>

        {/* মোবাইল ডান পাশের কন্ট্রোল (লগইন থাকলে বেল + অ্যাভাটার, নাহলে মেনু বাটন) */}
        <div className="ml-auto flex items-center gap-1.5 md:hidden">
          {currentUser ? (
            <button
              type="button"
              aria-label="Notifications (coming soon)"
              title="Notifications — reserved slot"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-5 w-5" />
            </button>
          ) : null}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                currentUser ? (
                  <button
                    type="button"
                    aria-label="Open account menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/40"
                  >
                    <Avatar size="default">
                      {currentUser.image ? (
                        <AvatarImage
                          src={currentUser.image}
                          alt={currentUser.name || "Member avatar"}
                        />
                      ) : null}
                      <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                        {getInitials(currentUser.name)}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                ) : (
                  <Button variant="outline" size="icon" aria-label="Open menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                )
              }
            />
            <SheetContent side="right" className="w-[320px] overflow-y-auto sm:w-[360px]">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <span className="font-[family-name:var(--font-heading)] text-xl text-foreground">
                    Haat<span className="text-primary">Nexus</span>
                  </span>
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-4 pb-6">
                {/* মোবাইল সার্চ */}
                <form onSubmit={handleSearch}>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search listings..."
                      className="h-10 rounded-full bg-muted/40 pl-9"
                      aria-label="Search listings"
                    />
                  </div>
                </form>

                {/* মোবাইল নেভিগেশন লিংক */}
                <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive(link.href)
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>

                {/* মোবাইল অথ অ্যাকশন: লগইন করা থাকলে প্রোফাইল ও রোল মেনু, নাহলে Login/Register */}
                {currentUser && roleConfig ? (
                  <div className="flex flex-col gap-3 border-t border-border pt-4">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar size="default">
                          {currentUser.image ? (
                            <AvatarImage
                              src={currentUser.image}
                              alt={currentUser.name || "Member avatar"}
                            />
                          ) : null}
                          <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                            {getInitials(currentUser.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {currentUser.name || "Member"}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {roleConfig.roleLabel}
                          </span>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          roleConfig.badgeClassName
                        )}
                      >
                        {roleConfig.badgeText}
                      </span>
                    </div>

                    <nav className="flex flex-col gap-1" aria-label="Mobile account navigation">
                      {roleConfig.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                          >
                            <Icon className="h-4 w-4 text-primary" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </nav>
                  </div>
                ) : (
                  <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setOpen(false);
                        router.push("/login");
                      }}
                    >
                      Login
                    </Button>
                    <Button
                      onClick={() => {
                        setOpen(false);
                        router.push("/register");
                      }}
                    >
                      Register
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* ট্যাবলেট সেকেন্ডারি নেভিগেশন */}
      <div className="hidden border-t border-border/70 bg-muted/30 md:block lg:hidden">
        <nav
          className="mx-auto flex w-full max-w-7xl items-center gap-5 overflow-x-auto px-4 py-2 sm:px-6"
          aria-label="Secondary navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap text-sm font-medium transition-colors hover:text-primary",
                isActive(link.href) ? "text-primary" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
