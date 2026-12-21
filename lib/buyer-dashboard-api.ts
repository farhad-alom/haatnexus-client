"use client"

import { getListingApiToken, LISTING_API_URL, readListingApiResponse } from "@/lib/listing-api"

export interface BuyerOrder {
  _id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded"
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded"
  shippingAddress: {
    name: string
    phone: string
    address: string
    city: string
  }
  listingSnapshot: {
    title: string
    image: string
    price: number
  }
  statusHistory: Array<{ status: BuyerOrder["status"]; date: string }>
  createdAt: string
  updatedAt: string
}

export interface BuyerReview {
  _id: string
  orderId: string
  reviewerId: string
  sellerId: string
  listingId: string
  rating: number
  comment: string
  createdAt: string
  listing?: { _id: string; title: string }
}

export interface BuyerStats {
  totalOrders: number
  totalAmountSpent: number
  wishlistCount: number
  recentOrders: BuyerOrder[]
  recentReviews: BuyerReview[]
}

export interface WishlistListing {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: "new" | "like-new" | "used" | "refurbished"
  location: string
  status: string
  sellerId: string
  category: { _id: string; name: string } | null
  seller: {
    name: string
    businessName?: string
    image?: string
    location?: string
  } | null
}

export interface BuyerProfile {
  _id: string
  name: string
  email: string
  profileImage?: string
  phone?: string
  address?: string
}

export interface SellerReview {
  _id: string
  rating: number
  comment: string
  createdAt: string
  reviewer: { name: string; image?: string } | null
}

interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

let wishlistCacheUser = ""
let wishlistCache: string[] | null = null
let wishlistRequest: Promise<string[]> | null = null

// API response-এ data না থাকলে response message-ই যথেষ্ট কি না যাচাই করা হয়।
async function requestApi<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = await getListingApiToken()
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${token}`)
  if (init.body) {
    headers.set("Content-Type", "application/json")
  }
  const response = await fetch(`${LISTING_API_URL}/api${path}`, {
    ...init,
    headers,
    cache: "no-store",
  })
  return readListingApiResponse<T>(response)
}

// endpoint থেকে response data array কি না যাচাই করে ফেরত দেওয়া হয়।
function requireArray<T>(data: unknown, message: string): T[] {
  if (!Array.isArray(data)) {
    throw new Error(message)
  }
  return data
}

export async function getBuyerStats(): Promise<BuyerStats> {
  const result = await requestApi<BuyerStats>("/stats/user")
  if (!result.data) {
    throw new Error("The server returned incomplete buyer statistics.")
  }
  return result.data
}

export async function getBuyerOrders(): Promise<BuyerOrder[]> {
  const result = await requestApi<BuyerOrder[]>("/orders/mine")
  return requireArray<BuyerOrder>(result.data, "The server returned invalid orders.")
}

export async function getBuyerOrder(id: string): Promise<BuyerOrder> {
  const result = await requestApi<BuyerOrder>(`/orders/${encodeURIComponent(id)}`)
  if (!result.data) {
    throw new Error("The server returned an incomplete order.")
  }
  return result.data
}

// paid order-এর authenticated PDF receipt browser-এ download করা হয়।
export async function downloadBuyerReceipt(orderId: string): Promise<void> {
  const token = await getListingApiToken()
  const response = await fetch(
    `${LISTING_API_URL}/api/payments/${encodeURIComponent(orderId)}/receipt`,
    {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/pdf" },
      cache: "no-store",
    },
  )

  if (!response.ok) {
    let message = "Could not download the receipt."
    try {
      const result: unknown = await response.json()
      if (
        typeof result === "object" && result !== null && !Array.isArray(result) &&
        "message" in result && typeof result.message === "string"
      ) message = result.message
    } catch {
      // server response JSON না হলে default error দেখানো হয়।
    }
    throw new Error(message)
  }

  if (!response.headers.get("content-type")?.includes("application/pdf")) {
    throw new Error("The server did not return a PDF receipt.")
  }
  const blob = await response.blob()
  if (!blob.size) throw new Error("The downloaded receipt is empty.")

  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = objectUrl
  link.download = `haatnexus-receipt-${orderId.slice(-8)}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

export async function deliverBuyerOrder(id: string): Promise<void> {
  await requestApi(`/orders/${encodeURIComponent(id)}/deliver`, { method: "PATCH" })
}

export async function cancelBuyerOrder(id: string): Promise<void> {
  await requestApi(`/orders/${encodeURIComponent(id)}/cancel`, { method: "PATCH" })
}

export async function getBuyerReviews(): Promise<BuyerReview[]> {
  const result = await requestApi<BuyerReview[]>("/reviews/mine")
  return requireArray<BuyerReview>(result.data, "The server returned invalid reviews.")
}

export async function submitBuyerReview(
  orderId: string,
  rating: number,
  comment: string,
): Promise<void> {
  await requestApi("/reviews", {
    method: "POST",
    body: JSON.stringify({ orderId, rating, comment }),
  })
}

export async function getWishlistListings(): Promise<WishlistListing[]> {
  const result = await requestApi<WishlistListing[]>("/wishlist")
  return requireArray<WishlistListing>(result.data, "The server returned an invalid wishlist.")
}

export async function getWishlistIds(userId: string): Promise<string[]> {
  if (wishlistCacheUser !== userId) {
    wishlistCacheUser = userId
    wishlistCache = null
    wishlistRequest = null
  }
  if (wishlistCache) {
    return wishlistCache
  }
  if (!wishlistRequest) {
    wishlistRequest = getWishlistListings()
      .then((listings) => {
        const ids = listings.map((listing) => listing._id)
        wishlistCache = ids
        return ids
      })
      .finally(() => {
        wishlistRequest = null
      })
  }
  return wishlistRequest
}

export async function toggleWishlistListing(
  listingId: string,
  isSaved: boolean,
): Promise<void> {
  await requestApi(`/wishlist/${encodeURIComponent(listingId)}`, {
    method: isSaved ? "DELETE" : "POST",
  })
  if (wishlistCache) {
    wishlistCache = isSaved
      ? wishlistCache.filter((id) => id !== listingId)
      : [...new Set([...wishlistCache, listingId])]
  }
}

export async function getSellerReviews(
  sellerId: string,
): Promise<SellerReview[]> {
  const result = await fetch(
    `${LISTING_API_URL}/api/reviews/seller/${encodeURIComponent(sellerId)}`,
    { cache: "no-store" },
  )
  const parsed = await readListingApiResponse<SellerReview[]>(result)
  return requireArray<SellerReview>(parsed.data, "The server returned invalid seller reviews.")
}

export async function getBuyerProfile(): Promise<BuyerProfile> {
  const result = await requestApi<BuyerProfile>("/users/me")
  if (!result.data) {
    throw new Error("The server returned an incomplete profile.")
  }
  return result.data
}

export async function updateBuyerProfile(
  updates: Pick<BuyerProfile, "name" | "profileImage" | "phone" | "address">,
): Promise<BuyerProfile> {
  const result = await requestApi<BuyerProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(updates),
  })
  if (!result.data) {
    throw new Error("The server returned an incomplete profile.")
  }
  return result.data
}

export async function uploadBuyerProfileImage(image: string): Promise<string> {
  const response = await fetch(`${LISTING_API_URL}/api/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image }),
  })
  const result = await readListingApiResponse<{ url: string }>(response)
  if (!result.data?.url) {
    throw new Error("The server returned an invalid image URL.")
  }
  return result.data.url
}
