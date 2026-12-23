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

export interface AdminReview {
  _id: string
  orderId: string
  reviewerId: string
  sellerId: string
  listingId: string
  rating: number
  comment: string
  createdAt: string
  reviewer?: { name?: string; image?: string } | null
  listing?: { title?: string } | null
}

export interface AdminPayment {
  _id: string
  orderId: string
  transactionId: string
  amount: number
  amountUsd?: number
  chargeAmountMinor?: number
  currency?: string
  method: string
  status: string
  gatewayResponse?: {
    sslcommerzRiskLevel?: number
    sslcommerzRefundRefId?: string
    sslcommerzRefundStatus?: string
  }
  createdAt: string
  order: AdminOrder | null
  buyer: { name?: string; email?: string } | null
  seller: { name?: string; email?: string } | null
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

export interface AdminListing {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: string
  location: string
  status: string
  isFeatured?: boolean
  createdAt: string
  seller: {
    name: string
    businessName?: string
    image?: string
    location?: string
  } | null
  category: { _id: string; name: string } | null
}

export interface AdminListingsPage {
  items: AdminListing[]
  total: number
  page: number
  totalPages: number
}

export interface AdminFeaturedListing {
  _id: string
  category: string
  title: string
  image: string
  price: number
  sellerName: string
  salesCount: number
  reason: "Pinned by admin" | "Top seller" | "Newest"
}

export interface AdminCategory {
  _id: string
  name: string
  description: string
  image: string
  isActive: boolean
  listingCount?: number
  createdAt?: string
}

export interface AdminCategoryInput {
  name: string
  description: string
  image: string
  isActive: boolean
}

// admin token-সহ API request পাঠিয়ে response data যাচাই করা হয়।
async function requestAdminApi<T>(path: string, init?: RequestInit): Promise<T>
async function requestAdminApi(
  path: string,
  init: RequestInit,
  allowNoData: true
): Promise<void>
async function requestAdminApi<T>(
  path: string,
  init: RequestInit = {},
  allowNoData = false
): Promise<T | void> {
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
    if (allowNoData) {
      return
    }
    throw new Error("The server returned an incomplete admin response.")
  }
  return result.data
}

// admin statistics API-র response আনা হয়।
export async function getAdminStats(): Promise<AdminStats> {
  return requestAdminApi<AdminStats>("/stats/admin")
}

// admin order filter, date range এবং page অনুযায়ী order আনা হয়।
export async function getAdminOrders(
  search: string,
  status: string,
  paymentStatus: string,
  dateFrom: string,
  dateTo: string,
  page: number,
  limit: number
): Promise<AdminPage<AdminOrder>> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  if (search.trim()) query.set("search", search.trim())
  if (status) query.set("status", status)
  if (paymentStatus) query.set("paymentStatus", paymentStatus)
  if (dateFrom) query.set("dateFrom", dateFrom)
  if (dateTo) query.set("dateTo", dateTo)
  const result = await requestAdminApi<unknown>(`/admin/orders?${query}`)
  if (!isAdminPage<AdminOrder>(result, isAdminOrder)) {
    throw new Error("The server returned invalid admin orders.")
  }
  return result
}

// নির্বাচিত order-এর পূর্ণ admin details আনা হয়।
export async function getAdminOrderDetails(
  orderId: string
): Promise<AdminOrder> {
  const result = await requestAdminApi<unknown>(
    `/admin/orders/${encodeURIComponent(orderId)}`
  )
  if (!isAdminOrder(result))
    throw new Error("The server returned invalid order details.")
  return result
}

// paid order-এর Stripe বা SSLCommerz refund server-এ নিশ্চিত করা হয়।
export async function refundAdminOrder(
  orderId: string,
): Promise<{ message: string; refundStatus?: string }> {
  const token = await getListingApiToken()
  const response = await fetch(
    `${LISTING_API_URL}/api/payments/${encodeURIComponent(orderId)}/refund`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  )
  const result = await readListingApiResponse<{ refundStatus?: string }>(
    response
  )
  return {
    message: result.message,
    refundStatus: result.data?.refundStatus,
  }
}

// risk-flagged SSLCommerz payment-এর admin approve বা refund চালানো হয়।
export async function resolveRiskPayment(
  orderId: string,
  action: "approve" | "refund",
): Promise<{ message: string; refundStatus?: string }> {
  const token = await getListingApiToken()
  const response = await fetch(
    `${LISTING_API_URL}/api/payments/${encodeURIComponent(orderId)}/resolve-risk`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action }),
      cache: "no-store",
    }
  )
  const result = await readListingApiResponse<{ refundStatus?: string }>(
    response
  )
  return {
    message: result.message,
    refundStatus: result.data?.refundStatus,
  }
}

// transaction ledger ও participant summary আনা হয়।
export async function getAdminPayments(): Promise<AdminPayment[]> {
  const result = await requestAdminApi<unknown>("/payments")
  if (!Array.isArray(result) || !result.every(isAdminPayment)) {
    throw new Error("The server returned invalid transactions.")
  }
  return result
}

// admin moderation-এর জন্য সব review আনা হয়।
export async function getAdminReviews(): Promise<AdminReview[]> {
  const result = await requestAdminApi<unknown>("/reviews")
  if (!Array.isArray(result) || !result.every(isAdminReview)) {
    throw new Error("The server returned invalid reviews.")
  }
  return result
}

// abusive review admin-এর নিশ্চিতকরণের পরে মুছে ফেলা হয়।
export async function removeAdminReview(reviewId: string): Promise<void> {
  await requestAdminApi(
    `/reviews/${encodeURIComponent(reviewId)}`,
    { method: "DELETE" },
    true
  )
}

// admin listing-গুলো search, filter, sort ও pagination দিয়ে আনা হয়।
export async function getAdminListings(
  search: string,
  status: string,
  sort: string,
  page: number,
  limit: number,
  pinnedOnly = false
): Promise<AdminListingsPage> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sort,
  })
  if (search.trim()) {
    query.set("search", search.trim())
  }
  if (status) {
    query.set("status", status)
  }
  if (pinnedOnly) {
    query.set("pinned", "true")
  }

  const result = await requestAdminApi<unknown>(
    `/listings/admin/all?${query.toString()}`
  )
  if (!isAdminListingsPage(result)) {
    throw new Error("The server returned invalid admin listings.")
  }
  return result
}

// admin home page-এর category featured picks আনা হয়।
export async function getAdminFeaturedListings(): Promise<
  AdminFeaturedListing[]
> {
  const result = await requestAdminApi<unknown>("/listings/featured/admin")
  if (!Array.isArray(result) || !result.every(isAdminFeaturedListing)) {
    throw new Error("The server returned invalid featured listings.")
  }
  return result
}

// admin active listing-কে category home pick হিসেবে pin বা unpin করে।
export async function toggleAdminListingPin(listingId: string): Promise<void> {
  await requestAdminApi<unknown>(
    `/listings/${encodeURIComponent(listingId)}/pin`,
    { method: "PATCH" }
  )
}

// listing approve বা reject moderation action পাঠানো হয়।
export async function reviewAdminListing(
  listingId: string,
  action: "approve" | "reject"
): Promise<void> {
  await requestAdminApi<unknown>(
    `/listings/${encodeURIComponent(listingId)}/${action}`,
    { method: "PATCH" }
  )
}

// admin listing-কে marketplace থেকে soft delete করা হয়।
export async function removeAdminListing(listingId: string): Promise<void> {
  await requestAdminApi(
    `/listings/${encodeURIComponent(listingId)}/admin`,
    { method: "DELETE" },
    true
  )
}

// inactive-সহ সব category admin-এর জন্য আনা হয়।
export async function getAdminCategories(): Promise<AdminCategory[]> {
  const result = await requestAdminApi<unknown>("/categories?all=true")
  if (!Array.isArray(result) || !result.every(isAdminCategory)) {
    throw new Error("The server returned invalid categories.")
  }
  return result
}

// নতুন category server-এ তৈরি করা হয়।
export async function createAdminCategory(
  input: AdminCategoryInput
): Promise<AdminCategory> {
  const result = await requestAdminApi<unknown>("/categories", {
    method: "POST",
    body: JSON.stringify(input),
  })
  if (!isAdminCategory(result)) {
    throw new Error("The server returned invalid category data.")
  }
  return result
}

// নির্বাচিত category-র তথ্য server-এ হালনাগাদ করা হয়।
export async function updateAdminCategory(
  categoryId: string,
  input: AdminCategoryInput
): Promise<AdminCategory> {
  const result = await requestAdminApi<unknown>(
    `/categories/${encodeURIComponent(categoryId)}`,
    { method: "PATCH", body: JSON.stringify(input) }
  )
  if (!isAdminCategory(result)) {
    throw new Error("The server returned invalid category data.")
  }
  return result
}

// listing থাকা category মুছে দেওয়ার অনুরোধ server-এ পাঠানো হয়।
export async function deleteAdminCategory(categoryId: string): Promise<void> {
  await requestAdminApi(
    `/categories/${encodeURIComponent(categoryId)}`,
    { method: "DELETE" },
    true
  )
}

// category image-কে upload service-এ পাঠিয়ে public URL পাওয়া হয়।
export async function uploadAdminCategoryImage(image: string): Promise<string> {
  const result = await requestAdminApi<unknown>("/upload", {
    method: "POST",
    body: JSON.stringify({ image }),
  })
  if (
    typeof result !== "object" ||
    result === null ||
    !("url" in result) ||
    typeof result.url !== "string" ||
    !result.url
  ) {
    throw new Error("The server returned an invalid image URL.")
  }
  return result.url
}

// search ও pagination দিয়ে user list আনা হয়।
export async function getAdminUsers(
  search: string,
  page: number,
  limit: number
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
  userId: string
): Promise<AdminUserDetails> {
  return requestAdminApi<AdminUserDetails>(
    `/admin/users/${encodeURIComponent(userId)}`
  )
}

// user account ban বা unban করা হয়।
export async function setAdminUserBanned(
  userId: string,
  banned: boolean
): Promise<AdminUser> {
  const action = banned ? "ban" : "unban"
  return requestAdminApi<AdminUser>(
    `/admin/users/${encodeURIComponent(userId)}/${action}`,
    { method: "PATCH" }
  )
}

// user account-কে approved seller role দেওয়া হয়।
export async function promoteAdminUser(userId: string): Promise<AdminUser> {
  return requestAdminApi<AdminUser>(
    `/admin/users/${encodeURIComponent(userId)}/promote`,
    { method: "PATCH" }
  )
}

// status অনুযায়ী seller application-গুলো আনা হয়।
export async function getAdminSellerApplications(
  status: AdminSellerStatus
): Promise<AdminSellerApplication[]> {
  const query = new URLSearchParams({ status })
  const applications = await requestAdminApi<unknown>(
    `/seller-applications?${query}`
  )
  if (!Array.isArray(applications)) {
    throw new Error("The server returned invalid seller applications.")
  }
  const validApplications = applications.filter(isAdminSellerApplication)
  if (validApplications.length !== applications.length) {
    throw new Error("The server returned invalid seller application data.")
  }
  return validApplications
}

// status অনুযায়ী seller account-গুলো pagination-সহ আনা হয়।
export async function getAdminSellers(
  status: AdminSellerStatus,
  page = 1,
  limit = 100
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
  sellerId: string
): Promise<AdminSellerDetails> {
  return requestAdminApi<AdminSellerDetails>(
    `/admin/sellers/${encodeURIComponent(sellerId)}`
  )
}

// seller application approve বা reject করা হয়।
export async function reviewAdminSellerApplication(
  applicationId: string,
  decision: "approve" | "reject"
): Promise<AdminSellerApplication> {
  return requestAdminApi<AdminSellerApplication>(
    `/seller-applications/${encodeURIComponent(applicationId)}/${decision}`,
    { method: "PATCH" }
  )
}

// আবেদন ছাড়া pending seller-কে সরাসরি approve বা reject করা হয়।
export async function reviewAdminSeller(
  sellerId: string,
  decision: "approve" | "reject"
): Promise<AdminUser> {
  return requestAdminApi<AdminUser>(
    `/admin/sellers/${encodeURIComponent(sellerId)}/${decision}`,
    { method: "PATCH" }
  )
}

// seller account-এ suspension প্রয়োগ করা হয়।
export async function suspendAdminSeller(sellerId: string): Promise<AdminUser> {
  return requestAdminApi<AdminUser>(
    `/admin/sellers/${encodeURIComponent(sellerId)}/suspend`,
    { method: "PATCH" }
  )
}

// application data-র প্রয়োজনীয় field-গুলো হাতে যাচাই করা হয়।
function isAdminSellerApplication(
  value: unknown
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

// API থেকে পাওয়া order response-এর প্রয়োজনীয় field যাচাই করা হয়।
function isAdminOrder(value: unknown): value is AdminOrder {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false
  const order = value as Record<string, unknown>
  return (
    typeof order._id === "string" &&
    typeof order.buyerId === "string" &&
    typeof order.sellerId === "string" &&
    typeof order.listingId === "string" &&
    typeof order.amount === "number" &&
    typeof order.status === "string" &&
    typeof order.paymentStatus === "string" &&
    typeof order.createdAt === "string" &&
    typeof order.listingSnapshot === "object" &&
    order.listingSnapshot !== null
  )
}

// paginated admin response-এর shape হাতে যাচাই করা হয়।
function isAdminPage<T>(
  value: unknown,
  isItem: (item: unknown) => item is T
): value is AdminPage<T> {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false
  const page = value as Record<string, unknown>
  return (
    Array.isArray(page.items) &&
    page.items.every(isItem) &&
    typeof page.total === "number" &&
    typeof page.page === "number" &&
    typeof page.limit === "number" &&
    typeof page.totalPages === "number"
  )
}

// review API response-এর required field যাচাই করা হয়।
function isAdminReview(value: unknown): value is AdminReview {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false
  const review = value as Record<string, unknown>
  return (
    typeof review._id === "string" &&
    typeof review.orderId === "string" &&
    typeof review.reviewerId === "string" &&
    typeof review.sellerId === "string" &&
    typeof review.listingId === "string" &&
    typeof review.rating === "number" &&
    typeof review.comment === "string" &&
    typeof review.createdAt === "string"
  )
}

// payment ও joined participant field যাচাই করা হয়।
function isAdminPayment(value: unknown): value is AdminPayment {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false
  const payment = value as Record<string, unknown>
  return (
    typeof payment._id === "string" &&
    typeof payment.orderId === "string" &&
    typeof payment.transactionId === "string" &&
    typeof payment.amount === "number" &&
    typeof payment.method === "string" &&
    typeof payment.status === "string" &&
    typeof payment.createdAt === "string"
  )
}

// admin listing page-এর API response হাতে যাচাই করা হয়।
function isAdminListingsPage(value: unknown): value is AdminListingsPage {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const page = value as Record<string, unknown>
  return (
    Array.isArray(page.items) &&
    page.items.every(isAdminListing) &&
    typeof page.total === "number" &&
    typeof page.page === "number" &&
    typeof page.totalPages === "number"
  )
}

// featured card-এর API field-গুলো হাতে যাচাই করা হয়।
function isAdminFeaturedListing(value: unknown): value is AdminFeaturedListing {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const listing = value as Record<string, unknown>
  return (
    typeof listing._id === "string" &&
    typeof listing.category === "string" &&
    typeof listing.title === "string" &&
    typeof listing.image === "string" &&
    typeof listing.price === "number" &&
    typeof listing.sellerName === "string" &&
    typeof listing.salesCount === "number" &&
    (listing.reason === "Pinned by admin" ||
      listing.reason === "Top seller" ||
      listing.reason === "Newest")
  )
}

// admin listing row-এর প্রয়োজনীয় field-গুলো যাচাই করা হয়।
function isAdminListing(value: unknown): value is AdminListing {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const listing = value as Record<string, unknown>
  return (
    typeof listing._id === "string" &&
    typeof listing.title === "string" &&
    typeof listing.description === "string" &&
    Array.isArray(listing.images) &&
    listing.images.every((image) => typeof image === "string") &&
    typeof listing.price === "number" &&
    typeof listing.categoryId === "string" &&
    typeof listing.condition === "string" &&
    typeof listing.location === "string" &&
    typeof listing.status === "string" &&
    typeof listing.createdAt === "string" &&
    (typeof listing.isFeatured === "boolean" ||
      listing.isFeatured === undefined) &&
    isAdminListingReference(listing.seller, "name") &&
    isAdminListingReference(listing.category, "_id", "name")
  )
}

// listing-এর seller ও category reference-এর shape যাচাই করা হয়।
function isAdminListingReference(
  value: unknown,
  ...requiredFields: string[]
): boolean {
  if (value === null) {
    return true
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    return false
  }
  const reference = value as Record<string, unknown>
  return requiredFields.every((field) => typeof reference[field] === "string")
}

// category API response-এর প্রয়োজনীয় field-গুলো যাচাই করা হয়।
function isAdminCategory(value: unknown): value is AdminCategory {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const category = value as Record<string, unknown>
  return (
    typeof category._id === "string" &&
    typeof category.name === "string" &&
    typeof category.description === "string" &&
    typeof category.image === "string" &&
    typeof category.isActive === "boolean" &&
    (category.listingCount === undefined ||
      typeof category.listingCount === "number") &&
    (category.createdAt === undefined || typeof category.createdAt === "string")
  )
}
