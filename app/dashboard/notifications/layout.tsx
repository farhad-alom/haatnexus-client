import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Notifications",
  "Review order, payment, listing, and marketplace notifications."
)

export default function NotificationsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children
}
