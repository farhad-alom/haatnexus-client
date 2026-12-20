export type CatalogCondition = "new" | "like-new" | "used" | "refurbished"
export type CatalogListingStatus =
  "pending" | "approved" | "rejected" | "sold" | "active"

export interface PublicCategory {
  _id: string
  name: string
  description: string
  image: string
}

export interface PublicListing {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: CatalogCondition
  location: string
  category: { _id: string; name: string } | null
  seller: {
    name: string
    businessName?: string
    image?: string
    location?: string
    averageRating?: number
    reviewCount?: number
  } | null
}

export interface PublicListingDetails extends PublicListing {
  sellerId: string
  status: CatalogListingStatus
  views: number
}

export interface PublicListingsPage {
  items: PublicListing[]
  total: number
  page: number
  totalPages: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// API উত্তরটি হাতে যাচাই করে data অংশ ফেরত দেওয়া হয়।
async function readApiData(response: Response): Promise<unknown> {
  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error("The server returned an invalid response.")
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("success" in payload) ||
    typeof payload.success !== "boolean" ||
    !("message" in payload) ||
    typeof payload.message !== "string"
  ) {
    throw new Error("The server returned an invalid response.")
  }

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || "The request could not be completed.")
  }

  if (!("data" in payload)) {
    throw new Error("The server returned an incomplete response.")
  }

  return payload.data
}

// category response সঠিক shape-এ আছে কি না দেখা হয়।
function isPublicCategory(value: unknown): value is PublicCategory {
  return (
    typeof value === "object" &&
    value !== null &&
    "_id" in value &&
    typeof value._id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "image" in value &&
    typeof value.image === "string"
  )
}

// listing condition ও listing card-এর প্রয়োজনীয় fields যাচাই করা হয়।
function isPublicListing(value: unknown): value is PublicListing {
  if (typeof value !== "object" || value === null) {
    return false
  }

  if (
    !("_id" in value) ||
    typeof value._id !== "string" ||
    !("title" in value) ||
    typeof value.title !== "string" ||
    !("description" in value) ||
    typeof value.description !== "string" ||
    !("images" in value) ||
    !Array.isArray(value.images) ||
    !value.images.every((image) => typeof image === "string") ||
    !("price" in value) ||
    typeof value.price !== "number" ||
    !Number.isFinite(value.price) ||
    !("categoryId" in value) ||
    typeof value.categoryId !== "string" ||
    !("condition" in value) ||
    !("location" in value) ||
    typeof value.location !== "string" ||
    !("category" in value) ||
    !("seller" in value)
  ) {
    return false
  }

  if (
    value.condition !== "new" &&
    value.condition !== "like-new" &&
    value.condition !== "used" &&
    value.condition !== "refurbished"
  ) {
    return false
  }

  const validCategory =
    value.category === null ||
    (typeof value.category === "object" &&
      value.category !== null &&
      "_id" in value.category &&
      typeof value.category._id === "string" &&
      "name" in value.category &&
      typeof value.category.name === "string")
  const validSeller =
    value.seller === null ||
    (typeof value.seller === "object" &&
      value.seller !== null &&
      "name" in value.seller &&
      typeof value.seller.name === "string" &&
      (!("businessName" in value.seller) ||
        typeof value.seller.businessName === "string") &&
      (!("image" in value.seller) || typeof value.seller.image === "string") &&
      (!("location" in value.seller) ||
        typeof value.seller.location === "string"))

  return validCategory && validSeller
}

// listing details-এর status, owner, এবং view count যাচাই করা হয়।
function isPublicListingDetails(value: unknown): value is PublicListingDetails {
  if (!isPublicListing(value)) {
    return false
  }

  return (
    "sellerId" in value &&
    typeof value.sellerId === "string" &&
    "status" in value &&
    (value.status === "pending" ||
      value.status === "approved" ||
      value.status === "rejected" ||
      value.status === "sold" ||
      value.status === "active") &&
    "views" in value &&
    typeof value.views === "number" &&
    Number.isFinite(value.views)
  )
}

// listing page-এর pagination data যাচাই করা হয়।
function isPublicListingsPage(value: unknown): value is PublicListingsPage {
  return (
    typeof value === "object" &&
    value !== null &&
    "items" in value &&
    Array.isArray(value.items) &&
    value.items.every(isPublicListing) &&
    "total" in value &&
    typeof value.total === "number" &&
    "page" in value &&
    typeof value.page === "number" &&
    "totalPages" in value &&
    typeof value.totalPages === "number"
  )
}

// public API থেকে শুধু active category তালিকা আনা হয়।
export async function getPublicCategories(
  signal?: AbortSignal
): Promise<PublicCategory[]> {
  const response = await fetch(`${API_BASE_URL}/api/categories`, {
    signal,
    cache: "no-store",
  })
  const data = await readApiData(response)
  if (!Array.isArray(data) || !data.every(isPublicCategory)) {
    throw new Error("The server returned invalid categories.")
  }
  return data
}

// filter query দিয়ে active listing pagination আনা হয়।
export async function getPublicListings(
  query: URLSearchParams,
  signal?: AbortSignal
): Promise<PublicListingsPage> {
  const response = await fetch(
    `${API_BASE_URL}/api/listings?${query.toString()}`,
    {
      signal,
      cache: "no-store",
    }
  )
  const data = await readApiData(response)
  if (!isPublicListingsPage(data)) {
    throw new Error("The server returned invalid listings.")
  }
  return data
}

// optional JWT পাঠিয়ে public অথবা নিজের pending listing-এর details আনা হয়।
export async function getPublicListingDetails(
  id: string,
  token?: string,
  signal?: AbortSignal
): Promise<PublicListingDetails | null> {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return null
  }

  const headers: Record<string, string> = {}
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(
    `${API_BASE_URL}/api/listings/${encodeURIComponent(id)}`,
    {
      headers,
      signal,
      cache: "no-store",
    }
  )

  if (response.status === 404) {
    return null
  }

  const data = await readApiData(response)
  if (!isPublicListingDetails(data)) {
    throw new Error("The server returned invalid listing details.")
  }
  return data
}
