export interface AssistantHistoryItem {
  role: "user" | "assistant"
  content: string
}

export interface AssistantListingCard {
  id: string
  title: string
  price: number
  image: string
}

export interface AssistantReply {
  reply: string
  listings: AssistantListingCard[]
}

interface AssistantApiResponse {
  success: boolean
  message: string
  data?: unknown
}

// Gemini chat response হাতে validate করে নিরাপদ card data ফেরত দেওয়া হয়।
export async function sendAssistantMessage(
  message: string,
  history: AssistantHistoryItem[],
): Promise<AssistantReply> {
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "")
  const response = await fetch(`${apiBase}/api/assistant/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history: history.slice(-10) }),
  })

  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error("The assistant returned an invalid response.")
  }
  if (
    typeof result !== "object" || result === null || Array.isArray(result) ||
    !("success" in result) || typeof result.success !== "boolean" ||
    !("message" in result) || typeof result.message !== "string"
  ) {
    throw new Error("The assistant returned an invalid response.")
  }

  const apiResult = result as AssistantApiResponse
  if (!response.ok || !apiResult.success) {
    throw new Error(apiResult.message || "Haat Assistant could not reply.")
  }
  if (typeof apiResult.data !== "object" || apiResult.data === null || Array.isArray(apiResult.data)) {
    throw new Error("The assistant returned an incomplete response.")
  }

  const data = apiResult.data as Record<string, unknown>
  if (typeof data.reply !== "string" || !Array.isArray(data.listings)) {
    throw new Error("The assistant returned an incomplete response.")
  }
  const listings: AssistantListingCard[] = []
  for (const item of data.listings) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      throw new Error("The assistant returned invalid listing cards.")
    }
    const listing = item as Record<string, unknown>
    if (
      typeof listing.id !== "string" || typeof listing.title !== "string" ||
      typeof listing.price !== "number" ||
      (listing.image !== undefined && typeof listing.image !== "string")
    ) {
      throw new Error("The assistant returned invalid listing cards.")
    }
    listings.push({
      id: listing.id,
      title: listing.title,
      price: listing.price,
      image: typeof listing.image === "string" ? listing.image : "",
    })
  }
  return { reply: data.reply, listings }
}
