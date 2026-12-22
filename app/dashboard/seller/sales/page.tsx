import { SellerSales } from "@/components/dashboard/seller/SellerSales"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Sales and Orders",
  "Track HaatNexus orders, payment statuses, and seller sales."
)

export default function SellerSalesPage() {
  return <SellerSales />
}
