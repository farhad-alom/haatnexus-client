import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Dashboard",
  "Manage your HaatNexus account, orders, listings, and marketplace activity."
)

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children
}
