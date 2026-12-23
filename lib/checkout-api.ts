export interface CheckoutShippingAddress {
  name: string
  phone: string
  address: string
  city: string
}

export type PaymentMethod = "stripe" | "sslcommerz"
export type PaymentCurrency = "usd" | "bdt"

export interface CheckoutQuote {
  currency: "usd"
  amountMinor: number
}

export interface CheckoutOrder {
  _id: string
  listingId: string
  status: string
  paymentStatus: string
  shippingAddress: CheckoutShippingAddress
  listingSnapshot: {
    title: string
    image: string
  }
}

export interface BuyerPaymentSummary {
  orderId: string
  status: "pending" | "paid" | "failed" | "refunded"
  currency: PaymentCurrency
  method: PaymentMethod
  chargeAmountMinor: number
}

export interface PaymentCheckoutSession {
  url: string
  currency: PaymentCurrency
  method: PaymentMethod
  amountMinor: number
}

export type StripeCheckout = PaymentCheckoutSession

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// API payload যাচাই করে data অংশ ফেরত দেওয়া হয়।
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

// API response-এ object আছে কি না দেখা হয়।
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

// server থেকে আসা USD quote-এর currency ও cent amount যাচাই করা হয়।
function isCheckoutQuote(value: unknown): value is CheckoutQuote {
  return (
    isRecord(value) &&
    value.currency === "usd" &&
    typeof value.amountMinor === "number" &&
    Number.isSafeInteger(value.amountMinor) &&
    value.amountMinor > 0
  )
}

// shipping address ও saved listing snapshot যাচাই করা হয়।
function isCheckoutOrder(value: unknown): value is CheckoutOrder {
  if (
    !isRecord(value) ||
    typeof value._id !== "string" ||
    !/^[a-f\d]{24}$/i.test(value._id) ||
    typeof value.listingId !== "string" ||
    !/^[a-f\d]{24}$/i.test(value.listingId)
  ) {
    return false
  }

  const address = value.shippingAddress
  const snapshot = value.listingSnapshot
  return (
    typeof value.status === "string" &&
    typeof value.paymentStatus === "string" &&
    isRecord(address) &&
    typeof address.name === "string" &&
    typeof address.phone === "string" &&
    typeof address.address === "string" &&
    typeof address.city === "string" &&
    isRecord(snapshot) &&
    typeof snapshot.title === "string" &&
    typeof snapshot.image === "string"
  )
}

// payment history-র USD/BDT amount, method ও status যাচাই করা হয় (পুরনো record হলে stripe/usd)।
function isBuyerPaymentSummary(value: unknown): value is BuyerPaymentSummary {
  if (!isRecord(value)) {
    return false
  }
  const currency = value.currency ?? "usd"
  const method = value.method ?? "stripe"
  return (
    /^[a-f\d]{24}$/i.test(String(value.orderId || "")) &&
    (value.status === "pending" ||
      value.status === "paid" ||
      value.status === "failed" ||
      value.status === "refunded") &&
    (currency === "usd" || currency === "bdt") &&
    (method === "stripe" || method === "sslcommerz") &&
    typeof value.chargeAmountMinor === "number" &&
    Number.isSafeInteger(value.chargeAmountMinor) &&
    value.chargeAmountMinor > 0
  )
}

// checkout শুরু করার আগে server-এর USD quote আনা হয়।
export async function getCheckoutQuote(
  listingId: string,
  token: string,
  signal?: AbortSignal
): Promise<CheckoutQuote> {
  const query = new URLSearchParams({ listingId })
  const response = await fetch(
    `${API_BASE_URL}/api/payments/quote?${query.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      signal,
      cache: "no-store",
    }
  )
  const data = await readApiData(response)
  if (!isCheckoutQuote(data)) {
    throw new Error("The server returned an invalid USD quote.")
  }
  return data
}

// database listing id এবং delivery address দিয়ে order তৈরি বা পুনরায় ব্যবহার করা হয়।
export async function createBuyerOrder(
  listingId: string,
  shippingAddress: CheckoutShippingAddress,
  token: string
): Promise<CheckoutOrder> {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ listingId, shippingAddress }),
    cache: "no-store",
  })
  const data = await readApiData(response)
  if (!isCheckoutOrder(data)) {
    throw new Error("The server returned an invalid order.")
  }
  return data
}

// order id ও নির্বাচিত gateway দিয়ে server-side Stripe বা SSLCommerz checkout তৈরি করা হয়।
export async function createPaymentCheckout(
  orderId: string,
  token: string,
  method: PaymentMethod = "stripe"
): Promise<PaymentCheckoutSession> {
  const response = await fetch(`${API_BASE_URL}/api/payments/checkout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ orderId, method }),
    cache: "no-store",
  })
  const data = await readApiData(response)

  const currency = isRecord(data) ? data.currency : undefined
  const responseMethod = isRecord(data) ? (data.method ?? method) : undefined
  if (
    !isRecord(data) ||
    typeof data.url !== "string" ||
    (currency !== "usd" && currency !== "bdt") ||
    (responseMethod !== "stripe" && responseMethod !== "sslcommerz") ||
    typeof data.amountMinor !== "number" ||
    !Number.isSafeInteger(data.amountMinor) ||
    data.amountMinor <= 0
  ) {
    throw new Error("The server returned an invalid payment checkout session.")
  }

  let checkoutUrl: URL
  try {
    checkoutUrl = new URL(data.url)
  } catch {
    throw new Error("The server returned an invalid checkout URL.")
  }
  if (checkoutUrl.protocol !== "https:") {
    throw new Error("The checkout URL must use HTTPS.")
  }

  return {
    url: checkoutUrl.toString(),
    currency,
    method: responseMethod,
    amountMinor: data.amountMinor,
  }
}

export async function createStripeCheckout(
  orderId: string,
  token: string
): Promise<StripeCheckout> {
  return createPaymentCheckout(orderId, token, "stripe")
}

// buyer-এর order API থেকে authenticated confirmation আনা হয়।
export async function getBuyerOrder(
  orderId: string,
  token: string,
  signal?: AbortSignal
): Promise<CheckoutOrder> {
  if (!/^[a-f\d]{24}$/i.test(orderId)) {
    throw new Error("The order reference is invalid.")
  }

  const response = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      signal,
      cache: "no-store",
    }
  )
  const data = await readApiData(response)
  if (!isCheckoutOrder(data)) {
    throw new Error("The server returned invalid order details.")
  }
  return data
}

// buyer-এর payment তালিকা থেকে gateway ও charge amount নেওয়া হয়।
export async function getBuyerPayments(
  token: string,
  signal?: AbortSignal
): Promise<BuyerPaymentSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/payments/mine`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
    cache: "no-store",
  })
  const data = await readApiData(response)
  if (!Array.isArray(data) || !data.every(isBuyerPaymentSummary)) {
    throw new Error("The server returned invalid payment details.")
  }
  return data.map((item) => ({
    ...item,
    currency: item.currency || "usd",
    method: item.method || "stripe",
  }))
}
