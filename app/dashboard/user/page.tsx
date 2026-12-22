import { BuyerOverview } from "@/components/dashboard/buyer/BuyerOverview";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata(
  "Buyer Dashboard",
  "Review your HaatNexus account, orders, and saved listings."
);

// buyer overview-এ live dashboard statistics দেখানো হয়।
export default function UserDashboardOverviewPage() {
  return <BuyerOverview />;
}
