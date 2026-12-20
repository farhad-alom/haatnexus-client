"use client"

import {
  getListingApiToken,
  LISTING_API_URL,
  readListingApiResponse,
} from "@/lib/listing-api"

export type AdminSellerStatus = "pending" | "approved" | "rejected"

export interface AdminUser {
  _id: string
  name: string
  email: string
  role: "user" | "seller" | "admin"
  sellerStatus?: AdminSellerStatus
  isBanned?: boolean
  profileImage?: string
  phone?: string
  address?: string
  businessName?: string
  businessDescription?: string
  createdAt?: string
  updatedAt?: string
}

export interface AdminPage<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface AdminOrder {
  _id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  status: string
  paymentStatus: string
  listingSnapshot: { title: string; image: string; price: number }
  createdAt: string
  buyer?: { name: string; email: string; profileImage?: string } | null
  seller?: { name: string; email: string; profileImage?: string } | null
}

export interface AdminUserDetails {
  user: AdminUser
  orders: AdminOrder[]
}

export interface AdminListing {
  _id: string
  title: string
  images: string[]
  price: number
  status: string
  createdAt: string
  categoryId: string
}

export interface AdminSellerDetails {
  seller: AdminUser
  listings: AdminListing[]
  sales: AdminOrder[]
}

export interface AdminApplicant {
  _id: string
  name: string
  email: string
  profileImage?: string
  role: string
  sellerStatus?: AdminSellerStatus
}

export interface AdminSellerApplication {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: AdminSellerStatus
  reviewedAt?: string
  createdAt: string
  applicant?: AdminApplicant
}

export interface AdminStats {
  totalUsers: number
  totalSellers: number
  listingsByStatus: Record<string, number>
  totalOrders: number
  totalRevenue: number
  monthlyListingTrend: Array<{ month: string; listings: number }>
  monthlyOrderTrend: Array<{ month: string; orders: number }>
  monthlyRevenueTrend: Array<{ month: string; revenue: number }>
  popularCategories: Array<{
    categoryId: string
    categoryName: string
    listings: number
  }>
  pendingSellerApplications: number
  sellerApplicationApprovalTrend: Array<{ month: string; approvals: number }>
}

// admin token-সহ API request পাঠিয়ে response data যাচাই করা হয়।
async function requestAdminApi<T>(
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
    throw new Error("The server returned an incomplete admin response.")
  }
  return result.data
}

// admin statistics API-র response আনা হয়।
export async function getAdminStats(): Promise<AdminStats> {
  return requestAdminApi<AdminStats>("/stats/admin")
}

// search ও pagination দিয়ে user list আনা হয়।
export async function getAdminUsers(
  search: string,
  page: number,
  limit: number,
): Promise<AdminPage<AdminUser>> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  if (search.trim()) {
    query.set("search", search.trim())
  }
  return requestAdminApi<AdminPage<AdminUser>>(`/admin/users?${query}`)
}

// নির্দিষ্ট user ও তার order details আনা হয়।
export async function getAdminUserDetails(
  userId: string,
): Promise<AdminUserDetails> {
  return requestAdminApi<AdminUserDetails>(
    `/admin/users/${encodeURIComponent(userId)}`,
  )
}

// user account ban বা unban করা হয়।
export async function setAdminUserBanned(
  userId: string,
  banned: boolean,
): Promise<AdminUser> {
  const action = banned ? "ban" : "unban"
  return requestAdminApi<AdminUser>(
    `/admin/users/${encodeURIComponent(userId)}/${action}`,
    { method: "PATCH" },
  )
}

// user account-কে approved seller role দেওয়া হয়।
export async function promoteAdminUser(userId: string): Promise<AdminUser> {
  return requestAdminApi<AdminUser>(
    `/admin/users/${encodeURIComponent(userId)}/promote`,
    { method: "PATCH" },
  )
}

// status অনুযায়ী seller application-গুলো আনা হয়।
export async function getAdminSellerApplications(
  status: AdminSellerStatus,
): Promise<AdminSellerApplication[]> {
  const query = new URLSearchParams({ status })
  const applications = await requestAdminApi<unknown>(
    `/seller-applications?${query}`,
  )
  if (!Array.isArray(applications)) {
    throw new Error("The server returned invalid seller applications.")
  }
  const validApplications = applications.filter(
    isAdminSellerApplication,
  )
  if (validApplications.length !== applications.length) {
    throw new Error("The server returned invalid seller application data.")
  }
  return validApplications
}

// status অনুযায়ী seller account-গুলো pagination-সহ আনা হয়।
export async function getAdminSellers(
  status: AdminSellerStatus,
  page = 1,
  limit = 100,
): Promise<AdminPage<AdminUser>> {
  const query = new URLSearchParams({
    sellerStatus: status,
    page: String(page),
    limit: String(limit),
  })
  return requestAdminApi<AdminPage<AdminUser>>(`/admin/sellers?${query}`)
}

// seller-এর listing ও sales details আনা হয়।
export async function getAdminSellerDetails(
  sellerId: string,
): Promise<AdminSellerDetails> {
  return requestAdminApi<AdminSellerDetails>(
    `/admin/sellers/${encodeURIComponent(sellerId)}`,
  )
}

// seller application approve বা reject করা হয়।
export async function reviewAdminSellerApplication(
  applicationId: string,
  decision: "approve" | "reject",
): Promise<AdminSellerApplication> {
  return requestAdminApi<AdminSellerApplication>(
    `/seller-applications/${encodeURIComponent(applicationId)}/${decision}`,
    { method: "PATCH" },
  )
}

// seller account-এ suspension প্রয়োগ করা হয়।
export async function suspendAdminSeller(sellerId: string): Promise<AdminUser> {
  return requestAdminApi<AdminUser>(
    `/admin/sellers/${encodeURIComponent(sellerId)}/suspend`,
    { method: "PATCH" },
  )
}

// application data-র প্রয়োজনীয় field-গুলো হাতে যাচাই করা হয়।
function isAdminSellerApplication(
  value: unknown,
): value is AdminSellerApplication {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const application = value as Record<string, unknown>
  return (
    typeof application._id === "string" &&
    typeof application.userId === "string" &&
    typeof application.businessName === "string" &&
    typeof application.businessDescription === "string" &&
    typeof application.nidOrDocument === "string" &&
    (application.status === "pending" ||
      application.status === "approved" ||
      application.status === "rejected") &&
    typeof application.createdAt === "string"
  )
}
