"use client"

import { useParams } from "next/navigation"
import { ListingForm } from "@/components/dashboard/seller/ListingForm"

// URL থেকে listing ID নিয়ে edit form-এ পাঠানো হয়।
export default function EditListingPage() {
  const params = useParams<{ id: string }>()
  return <ListingForm listingId={params.id} mode="edit" />
}
