"use client"

import {
  getListingApiToken,
  LISTING_API_URL,
  readListingApiResponse,
} from "@/lib/listing-api"
import type { BuyerOrder } from "@/lib/buyer-dashboard-api"

export interface SellerStats {
  listingsByStatus: {
    active: number
    pending: number
    sold: number
  }
  totalOrdersReceived: number
  totalSalesRevenue: number
  pendingShipments: number
  recentOrders: SellerOrder[]
  monthlyRevenueTrend: Array<{ month: string; revenue: number }>
  monthlyOrderTrend: Array<{ month: string; orders: number }>
}

export interface SellerOrderBuyer {
  _id?: string
  name: string
  profileImage?: string
}

export interface SellerOrder extends BuyerOrder {
  buyer?: SellerOrderBuyer | null
}

export interface SellerPayment {
  _id: string
  orderId: string
  transactionId: string
  amount: number
  currency?: "usd" | "bdt"
  chargeAmountMinor: number
  method?: "stripe" | "sslcommerz"
  status: "pending" | "paid" | "failed" | "refunded"
  createdAt: string
  updatedAt: string
}

export interface SellerProfile {
  _id: string
  name: string
  email: string
  profileImage?: string
  phone?: string
  address?: string
  businessName?: string
  businessDescription?: string
  sellerStatus?: string
}

// seller token দিয়ে API response যাচাই করে data ফেরত দেওয়া হয়।
async function requestSellerApi<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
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
  const result = await readListingApiResponse<T>(response)
  if (result.data === undefined) {
    throw new Error("The server returned an incomplete seller dashboard response.")
  }
  return result.data
}

// API থেকে array response এসেছে কি না যাচাই করা হয়।
function requireArray<T>(data: unknown, message: string): T[] {
  if (!Array.isArray(data)) {
    throw new Error(message)
  }
  return data
}

// seller dashboard-এর aggregation result আনা হয়।
export async function getSellerStats(): Promise<SellerStats> {
  return requestSellerApi<SellerStats>("/stats/seller")
}

// seller-এর order তালিকা আনা হয়।
export async function getSellerSales(): Promise<SellerOrder[]> {
  const result = await requestSellerApi<unknown>("/orders/sales")
  return requireArray<SellerOrder>(result, "The server returned invalid sales.")
}

// seller-এর Stripe payment history আনা হয়।
export async function getSellerPayments(): Promise<SellerPayment[]> {
  const result = await requestSellerApi<unknown>("/payments/sales")
  return requireArray<SellerPayment>(
    result,
    "The server returned invalid seller payments.",
  )
}

// seller-এর shipment state server-এ হালনাগাদ করা হয়।
export async function updateSellerOrderStatus(
  orderId: string,
  action: "ship" | "deliver",
): Promise<void> {
  await requestSellerApi(
    `/orders/${encodeURIComponent(orderId)}/${action}`,
    { method: "PATCH" },
  )
}

// seller-এর storefront profile আনা হয়।
export async function getSellerProfile(): Promise<SellerProfile> {
  return requestSellerApi<SellerProfile>("/users/me")
}

// seller-এর business ও contact তথ্য সংরক্ষণ করা হয়।
export async function updateSellerProfile(
  updates: Pick<
    SellerProfile,
    "name" | "profileImage" | "phone" | "address" | "businessName" | "businessDescription"
  >,
): Promise<SellerProfile> {
  return requestSellerApi<SellerProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(updates),
  })
}

// profile photo ImgBB-তে upload করে পাওয়া URL ফেরত দেওয়া হয়।
export async function uploadSellerProfileImage(image: string): Promise<string> {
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
