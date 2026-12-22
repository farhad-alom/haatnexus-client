import { AdminOverview } from "@/components/dashboard/admin/AdminOverview"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Admin Dashboard",
  "Review marketplace activity and manage HaatNexus administration."
)

export default function AdminDashboardOverviewPage() {
  return <AdminOverview />
}
