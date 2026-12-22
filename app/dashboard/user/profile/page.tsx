import { BuyerProfile } from "@/components/dashboard/buyer/BuyerProfile"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Profile Settings",
  "Manage your HaatNexus account and contact information."
)

export default function BuyerProfilePage() {
  return <BuyerProfile />
}
