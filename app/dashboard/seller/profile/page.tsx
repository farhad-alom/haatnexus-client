import { SellerProfile } from "@/components/dashboard/seller/SellerProfile"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Seller Profile",
  "Review and update your HaatNexus seller profile."
)

export default function SellerProfilePage() {
  return <SellerProfile />
}
