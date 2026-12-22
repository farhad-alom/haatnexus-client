import {
  Bell,
  CreditCard,
  FolderTree,
  Heart,
  LayoutDashboard,
  Package,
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
} from "lucide-react"

export type DashboardRole = "user" | "seller" | "admin"

export interface DashboardMenuItem {
  label: string
  href: string
  icon: LucideIcon
}

// প্রতিটি ভূমিকার নেভিগেশন আলাদা করে রাখা হয়েছে।
export const dashboardMenu: Record<DashboardRole, DashboardMenuItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/user/reviews", icon: Star },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { label: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart },
    {
      label: "Become a Seller",
      href: "/dashboard/user/become-seller",
      icon: Store,
    },
    { label: "Profile", href: "/dashboard/user/profile", icon: User },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My Listings", href: "/dashboard/seller/listings", icon: Package },
    {
      label: "Create Listing",
      href: "/dashboard/seller/listings/create",
      icon: PlusCircle,
    },
    { label: "My Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    {
      label: "My Purchases",
      href: "/dashboard/seller/purchases",
      icon: Receipt,
    },
    { label: "Profile", href: "/dashboard/seller/profile", icon: User },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Sellers", href: "/dashboard/admin/sellers", icon: ShieldCheck },
    { label: "Listings", href: "/dashboard/admin/listings", icon: Package },
    {
      label: "Categories",
      href: "/dashboard/admin/categories",
      icon: FolderTree,
    },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  ],
}

// লগইন করা ভূমিকার জন্য ড্যাশবোর্ডের মূল পাথ দেওয়া হয়।
export function getDashboardPath(role: string | null | undefined): string {
  if (role === "admin") {
    return "/dashboard/admin"
  }
  if (role === "seller") {
    return "/dashboard/seller"
  }
  return "/dashboard/user"
}
