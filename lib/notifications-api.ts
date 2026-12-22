import {
  getListingApiToken,
  LISTING_API_URL,
  readListingApiResponse,
} from "@/lib/listing-api"

export interface UserNotification {
  _id: string
  type: string
  message: string
  link: string
  isRead: boolean
  createdAt: string
}

// পরিচিত authenticated notification endpoint-এ request পাঠানো হয়।
async function requestNotifications<T>(
  path: string,
  method = "GET",
  requireData = true
): Promise<T | undefined> {
  const token = await getListingApiToken()
  const response = await fetch(`${LISTING_API_URL}/api/notifications${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  const result = await readListingApiResponse<T>(response)
  if (requireData && result.data === undefined) {
    throw new Error("The server returned an incomplete notification response.")
  }
  return result.data
}

// notification list-এর প্রতিটি field হাতে যাচাই করা হয়।
function isUserNotification(value: unknown): value is UserNotification {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const item = value as Record<string, unknown>
  return (
    typeof item._id === "string" &&
    typeof item.type === "string" &&
    typeof item.message === "string" &&
    typeof item.link === "string" &&
    typeof item.isRead === "boolean" &&
    typeof item.createdAt === "string"
  )
}

// user-এর notification list যাচাই করে ফেরত দেওয়া হয়।
export async function getUserNotifications(): Promise<UserNotification[]> {
  const data = await requestNotifications<unknown>("/mine")
  if (!Array.isArray(data) || !data.every(isUserNotification)) {
    throw new Error("The server returned invalid notifications.")
  }
  return data
}

// একটি notification read করা হয়।
export async function markUserNotificationRead(id: string): Promise<void> {
  await requestNotifications<unknown>(
    `/${encodeURIComponent(id)}/read`,
    "PATCH",
    false
  )
}

// সব notification read করা হয়।
export async function markAllUserNotificationsRead(): Promise<void> {
  await requestNotifications<unknown>("/read-all", "PATCH", false)
}
