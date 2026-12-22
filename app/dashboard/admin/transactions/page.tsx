import { AdminTransactions } from "@/components/dashboard/admin/AdminTransactions"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Transactions",
  "Review HaatNexus payment transactions and refund statuses."
)

export default function AdminTransactionsPage() {
  return <AdminTransactions />
}
