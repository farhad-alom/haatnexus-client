import { AdminUsers } from "@/components/dashboard/admin/AdminUsers"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Manage Users",
  "Review member accounts, roles, and account access on HaatNexus."
)

export default function AdminUsersPage() {
  return <AdminUsers />
}
