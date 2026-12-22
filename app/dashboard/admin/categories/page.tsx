import { AdminCategories } from "@/components/dashboard/admin/AdminCategories"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Manage Categories",
  "Create, update, and review HaatNexus marketplace categories."
)

// admin category management page দেখানো হয়।
export default function AdminCategoriesPage() {
  return <AdminCategories />
}
