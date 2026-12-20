"use client"

import { authClient } from "@/lib/auth-client"

export type ListingCondition = "new" | "like-new" | "used" | "refurbished"
export type ListingStatus =
  "pending" | "approved" | "rejected" | "sold" | "active"

export interface SellerListing {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: ListingCondition
  location: string
  status: ListingStatus
  views: number
  createdAt: string
}

export interface ListingCategory {
  _id: string
  name: string
}

interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

export const LISTING_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// BetterAuth থেকে API অনুরোধের জন্য JWT নেওয়া হয়।
export async function getListingApiToken(): Promise<string> {
  const { data, error } = await authClient.token()
  if (error || !data?.token) {
    throw new Error(error?.message || "Could not verify your session.")
  }
  return data.token
}

// seller-এর নিজের listing API থেকে লোড করে।
export async function getMyListings(): Promise<SellerListing[]> {
  const token = await getListingApiToken()
  const response = await fetch(`${LISTING_API_URL}/api/listings/mine`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const result = await readListingApiResponse<SellerListing[]>(response)
  if (!Array.isArray(result.data)) {
    throw new Error("The server returned an invalid listings response.")
  }
  return result.data
}

// API উত্তর যাচাই করে server-এর error message দেখানো হয়।
export async function readListingApiResponse<T>(
  response: Response
): Promise<ApiResponse<T>> {
  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error("The server returned an invalid response.")
  }

  if (
    typeof result !== "object" ||
    result === null ||
    !("success" in result) ||
    typeof result.success !== "boolean" ||
    !("message" in result) ||
    typeof result.message !== "string"
  ) {
    throw new Error("The server returned an invalid response.")
  }

  const apiResult = result as ApiResponse<T>
  if (!response.ok || !apiResult.success) {
    throw new Error(apiResult.message || "The request could not be completed.")
  }
  return apiResult
}
