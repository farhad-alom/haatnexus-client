import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Edit Listing",
  "Update your HaatNexus listing details, photos, and price."
)

export default function EditListingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children
}
