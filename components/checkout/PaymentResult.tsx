"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { CheckoutFrame } from "@/components/checkout/CheckoutFrame"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import {
  getBuyerOrder,
  getBuyerPayments,
  type BuyerPaymentSummary,
  type CheckoutOrder,
} from "@/lib/checkout-api"
import { getListingApiToken } from "@/lib/listing-api"

interface PaymentResultProps {
  mode: "success" | "cancel"
  orderId: string
}

interface PaymentResultData {
  key: string
  order?: CheckoutOrder
  payment?: BuyerPaymentSummary
  error?: string
}

type PaymentDisplayState =
  | "paid"
  | "cancelled"
  | "refunded"
  | "processing"
  | "unverified"

// currency অনুযায়ী payment amount দেখানো হয়।
function formatPaymentAmount(
  amountMinor: number,
  currency: "usd" | "bdt",
): string {
  if (currency === "bdt") {
    return `৳ ${new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 2,
    }).format(amountMinor / 100)}`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountMinor / 100)
}

// একাধিক payment থাকলে paid আগে, তারপর refunded, pending ও সর্বশেষ record বাছাই করা হয়।
function pickPrimaryPayment(
  payments: BuyerPaymentSummary[],
  orderId: string,
): BuyerPaymentSummary | undefined {
  const matching = payments.filter((item) => item.orderId === orderId)
  if (matching.length === 0) {
    return undefined
  }
  return (
    matching.find((item) => item.status === "paid") ||
    matching.find((item) => item.status === "refunded") ||
    matching.find((item) => item.status === "pending") ||
    matching[0]
  )
}

// order এবং payment status মিলিয়ে সঠিক result state নির্ধারণ করা হয়।
function getPaymentDisplayState(
  order: CheckoutOrder,
  payment: BuyerPaymentSummary,
  mode: PaymentResultProps["mode"]
): PaymentDisplayState {
  if (order.paymentStatus === "refunded" || payment.status === "refunded") {
    return "refunded"
  }
  if (order.paymentStatus === "paid" && payment.status === "paid") {
    return "paid"
  }
  if (payment.status === "pending") {
    return "processing"
  }
  return mode === "cancel" ? "cancelled" : "unverified"
}

// payment status যাচাই হওয়ার সময় result page-এর skeleton দেখানো হয়।
function PaymentResultSkeleton() {
  return (
    <CheckoutFrame status="secure">
      <div className="mx-auto w-full max-w-3xl py-4" aria-busy="true">
        <Card className="rounded-2xl">
          <CardContent className="flex flex-col items-center gap-6 p-6 text-center sm:p-10">
            <Skeleton className="size-16 rounded-full" />
            <div className="w-full max-w-lg space-y-3">
              <Skeleton className="mx-auto h-8 w-64 max-w-full" />
              <Skeleton className="mx-auto h-5 w-full" />
            </div>
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-11 w-full max-w-sm" />
          </CardContent>
        </Card>
      </div>
    </CheckoutFrame>
  )
}

// result যাচাই না হলে success বা cancel বলে অনুমান করা হয় না।
function PaymentResultError({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <CheckoutFrame status="cancel">
      <div className="mx-auto w-full max-w-2xl py-6">
        <Alert variant="destructive" className="p-5">
          <AlertCircle className="size-5" aria-hidden="true" />
          <AlertTitle>
            <h1 className="text-base font-semibold">
              Payment status could not be verified
            </h1>
          </AlertTitle>
          <AlertDescription className="mt-2 flex flex-wrap items-center gap-3">
            <span>{message}</span>
            {onRetry ? (
              <Button type="button" variant="outline" onClick={onRetry}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            ) : null}
            <Button
              nativeButton={false}
              variant="link"
              render={<Link href="/listings" />}
              className="h-10 px-2"
            >
              Browse listings
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    </CheckoutFrame>
  )
}

// authenticated order ও Stripe payment record দিয়ে verified result দেখানো হয়।
export function PaymentResult({ mode, orderId }: PaymentResultProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const viewerId = session?.user.id || ""
  const viewerRole = (session?.user as { role?: string } | undefined)?.role
  const [result, setResult] = useState<PaymentResultData | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const requestKey = JSON.stringify([mode, orderId, viewerId, retryCount])
  const currentResult = result?.key === requestKey ? result : null
  const validOrderId = /^[a-f\d]{24}$/i.test(orderId)
  const resultPath = validOrderId
    ? `/payment/${mode === "success" ? "success" : "cancel"}?orderId=${encodeURIComponent(orderId)}`
    : `/payment/${mode === "success" ? "success" : "cancel"}`

  useEffect(() => {
    if (sessionPending || !viewerId || !validOrderId) {
      return
    }

    const controller = new AbortController()

    async function loadPaymentResult() {
      try {
        const token = await getListingApiToken()
        const [order, payments] = await Promise.all([
          getBuyerOrder(orderId, token, controller.signal),
          getBuyerPayments(token, controller.signal),
        ])
        if (controller.signal.aborted) {
          return
        }

        const payment = pickPrimaryPayment(payments, orderId)
        if (!payment) {
          setResult({
            key: requestKey,
            error: "No payment record was found for this order.",
          })
          return
        }
        setResult({ key: requestKey, order, payment })
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            error:
              error instanceof Error
                ? error.message
                : "Could not load the payment result.",
          })
        }
      }
    }

    void loadPaymentResult()
    return () => controller.abort()
  }, [orderId, requestKey, sessionPending, validOrderId, viewerId])

  if (sessionPending) {
    return <PaymentResultSkeleton />
  }

  if (!validOrderId) {
    return (
      <PaymentResultError message="The payment return did not include a valid order reference." />
    )
  }

  if (!viewerId) {
    const callback = new URLSearchParams({ callbackURL: resultPath })
    return (
      <CheckoutFrame status="cancel">
        <div className="mx-auto w-full max-w-2xl py-6">
          <Card className="rounded-2xl">
            <CardHeader>
              <h1 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
                Sign in to verify your order
              </h1>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Order details and payment status are only shown to the signed-in buyer.
              </p>
              <Button
                nativeButton={false}
                render={<Link href={`/login?${callback.toString()}`} />}
              >
                Sign in to continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </CheckoutFrame>
    )
  }

  if (!currentResult) {
    return <PaymentResultSkeleton />
  }
  if (currentResult.error) {
    return (
      <PaymentResultError
        message={currentResult.error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    )
  }
  if (!currentResult.order || !currentResult.payment) {
    return (
      <PaymentResultError
        message="The server returned incomplete order or payment details."
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    )
  }

  const order = currentResult.order
  const payment = currentResult.payment
  const displayState = getPaymentDisplayState(order, payment, mode)
  const gatewayLabel = payment.method === "sslcommerz" ? "SSLCommerz" : "Stripe"
  const currencyCode = payment.currency === "bdt" ? "BDT" : "USD"
  const formattedAmount = formatPaymentAmount(
    payment.chargeAmountMinor,
    payment.currency || "usd",
  )

  if (displayState === "unverified") {
    return (
      <PaymentResultError
        message={`${gatewayLabel} has not confirmed a successful payment for this order.`}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    )
  }

  const isPaid = displayState === "paid"
  const isRefunded = displayState === "refunded"
  const isProcessing = displayState === "processing"
  const title = isPaid
    ? "Payment Successful!"
    : isRefunded
      ? "Payment Refunded"
      : isProcessing
        ? "Payment Processing"
        : "Payment Cancelled"
  const description = isPaid
    ? "Your payment is confirmed. Your order is ready for the seller to prepare."
    : isRefunded
      ? `This payment was refunded. ${gatewayLabel} will return the funds to your original payment method.`
      : isProcessing
        ? "We are still checking your payment. Please wait a moment before trying again."
        : "Your payment was not completed. No successful charge was confirmed, and you can return to checkout."
  const summaryLabel = isPaid
    ? `Paid via ${gatewayLabel}`
    : `Attempted via ${gatewayLabel}`
  const orderDetailsHref =
    viewerRole === "seller"
      ? `/dashboard/seller/purchases/${encodeURIComponent(order._id)}`
      : `/dashboard/user/orders/${encodeURIComponent(order._id)}`

  return (
    <CheckoutFrame status={isPaid ? "success" : "cancel"}>
      <div className="mx-auto w-full max-w-3xl">
        <Card className="rounded-2xl">
          <CardContent className="flex flex-col items-center gap-6 p-5 text-center sm:p-8 md:p-10">
            <div
              className={`flex size-16 items-center justify-center rounded-full ${
                isPaid
                  ? "bg-primary/10 text-primary"
                  : isRefunded
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {isPaid ? (
                <CheckCircle2 className="size-9" aria-hidden="true" />
              ) : isProcessing ? (
                <LoaderCircle
                  className="size-9 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <CircleAlert className="size-9" aria-hidden="true" />
              )}
            </div>

            <div className="flex max-w-xl flex-col items-center gap-3">
              <span className="rounded-full border border-border bg-muted px-3 py-1 font-mono text-xs tabular-nums">
                Order #{order._id}
              </span>
              <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {description}
              </p>
            </div>

            <section
              id="order-details"
              aria-label="Order details"
              className="w-full space-y-5 rounded-xl border border-border bg-muted/40 p-4 text-left sm:p-6"
            >
              <div className="flex items-start gap-4 border-b border-border pb-4">
                <div className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
                  <CatalogImage
                    src={order.listingSnapshot.image}
                    alt={order.listingSnapshot.title}
                    sizes="80px"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="font-semibold leading-snug">
                    {order.listingSnapshot.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Order reference: {order._id}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums sm:text-base">
                  {formattedAmount}
                </span>
              </div>

              <div className="grid gap-5 text-sm sm:grid-cols-2">
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Delivering To
                  </h3>
                  <p className="leading-relaxed">
                    {order.shippingAddress.name}
                    <br />
                    {order.shippingAddress.address}
                    <br />
                    {order.shippingAddress.city}
                    <br />
                    {order.shippingAddress.phone}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Payment Status
                  </h3>
                  <span
                    className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                      isPaid
                        ? "bg-primary/10 text-primary"
                        : isRefunded
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isPaid ? (
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    ) : null}
                    {isPaid
                      ? summaryLabel
                      : isRefunded
                        ? "Refunded"
                        : isProcessing
                          ? "Processing"
                          : "Not completed"}
                  </span>
                  <p className="pt-1 text-xs text-muted-foreground">
                    {summaryLabel}: {formattedAmount}
                  </p>
                </div>
              </div>
            </section>

            <div className="flex w-full flex-col justify-center gap-3 sm:flex-row">
              {isPaid ? (
                <Button
                  nativeButton={false}
                  render={<Link href={orderDetailsHref} />}
                  className="h-11 w-full px-5 sm:w-auto"
                >
                  View Order Details
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              ) : isRefunded || isProcessing ? null : (
                <Button
                  nativeButton={false}
                  render={
                    <Link
                      href={`/checkout/${encodeURIComponent(order.listingId)}`}
                    />
                  }
                  className="h-11 w-full px-5 sm:w-auto"
                >
                  Try Again
                  <RefreshCw className="size-4" aria-hidden="true" />
                </Button>
              )}
              {isPaid || isRefunded || isProcessing ? (
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={<Link href="/listings" />}
                  className="h-11 w-full px-5 sm:w-auto"
                >
                  Continue Browsing
                </Button>
              ) : (
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={
                    <Link
                      href={`/listings/${encodeURIComponent(order.listingId)}`}
                    />
                  }
                  className="h-11 w-full px-5 sm:w-auto"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back to Listing
                </Button>
              )}
            </div>

            <div className="flex items-start gap-2 text-left text-xs text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p>
                Payment status and {currencyCode} amount above are verified from HaatNexus&apos;s
                server records.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </CheckoutFrame>
  )
}
