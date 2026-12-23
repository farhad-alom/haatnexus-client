"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  MapPin,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { CheckoutFrame } from "@/components/checkout/CheckoutFrame"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { authClient } from "@/lib/auth-client"
import {
  createBuyerOrder,
  createPaymentCheckout,
  getCheckoutQuote,
  type CheckoutQuote,
  type CheckoutShippingAddress,
  type PaymentMethod,
} from "@/lib/checkout-api"
import { getListingApiToken } from "@/lib/listing-api"
import {
  getPublicListingDetails,
  type PublicListingDetails,
} from "@/lib/public-catalog-api"

interface CheckoutPageProps {
  listingId: string
}

interface CheckoutPageResult {
  key: string
  listing?: PublicListingDetails
  quote?: CheckoutQuote
  error?: string
  notFound?: boolean
}

type ShippingErrors = Partial<Record<keyof CheckoutShippingAddress, string>>

const EMPTY_ADDRESS: CheckoutShippingAddress = {
  name: "",
  phone: "",
  address: "",
  city: "",
}

// USD-তে Stripe-এর cent amount দেখানো হয়।
function formatUsd(amountMinor: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountMinor / 100)
}

// BDT-তে SSLCommerz-এর listing price দেখানো হয়।
function formatBdt(amount: number): string {
  return `৳ ${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(amount)}`
}

// ডেলিভারির জন্য প্রয়োজনীয় field-গুলো হাতে যাচাই করা হয়।
function validateShippingAddress(
  address: CheckoutShippingAddress
): ShippingErrors {
  const errors: ShippingErrors = {}
  const name = address.name.trim()
  const phoneDigits = address.phone.replace(/\D/g, "")
  const street = address.address.trim()
  const city = address.city.trim()
  const localPhone = phoneDigits.length === 11 && phoneDigits.startsWith("01")
  const internationalPhone =
    phoneDigits.length === 13 && phoneDigits.startsWith("8801")

  if (name.length < 2 || name.length > 100) {
    errors.name = "Enter your full name (2 to 100 characters)."
  }
  if (!localPhone && !internationalPhone) {
    errors.phone = "Enter a valid Bangladesh number, such as +880 1XXX-XXXXXX."
  }
  if (street.length < 5 || street.length > 300) {
    errors.address = "Enter a delivery address between 5 and 300 characters."
  }
  if (city.length < 2 || city.length > 100) {
    errors.city = "Enter a city between 2 and 100 characters."
  }

  return errors
}

// listing ও USD quote আসা পর্যন্ত checkout layout skeleton দিয়ে দেখানো হয়।
function CheckoutLoading() {
  return (
    <CheckoutFrame status="secure">
      <div className="mx-auto w-full max-w-6xl space-y-8" aria-busy="true">
        <div className="space-y-3">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
          <Skeleton className="h-[620px] rounded-2xl" />
          <Skeleton className="h-[420px] rounded-2xl" />
        </div>
      </div>
    </CheckoutFrame>
  )
}

// checkout load failure-এ স্পষ্ট কারণ ও পুনরায় চেষ্টার action দেখানো হয়।
function CheckoutLoadError({
  message,
  onRetry,
  notFound = false,
}: {
  message: string
  onRetry: () => void
  notFound?: boolean
}) {
  return (
    <CheckoutFrame status="secure">
      <div className="mx-auto w-full max-w-2xl py-8">
        <Alert variant={notFound ? "default" : "destructive"} className="p-5">
          <AlertCircle className="size-5" aria-hidden="true" />
          <AlertTitle>
            <h1 className="text-base font-semibold">
              {notFound ? "Listing not found" : "Checkout unavailable"}
            </h1>
          </AlertTitle>
          <AlertDescription className="mt-2 flex flex-wrap items-center gap-3">
            <span>{message}</span>
            {!notFound ? (
              <Button type="button" variant="outline" onClick={onRetry}>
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

// login user-এর listing, quote ও shipping details দিয়ে Stripe Checkout শুরু করা হয়।
export function CheckoutPage({ listingId }: CheckoutPageProps) {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const viewerId = session?.user.id || ""
  const [result, setResult] = useState<CheckoutPageResult | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [address, setAddress] = useState(EMPTY_ADDRESS)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe")
  const [fieldErrors, setFieldErrors] = useState<ShippingErrors>({})
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reviewUpdatedQuote, setReviewUpdatedQuote] = useState(false)
  const requestKey = JSON.stringify([listingId, viewerId, retryCount])
  const currentResult = result?.key === requestKey ? result : null
  const checkoutPath = `/checkout/${encodeURIComponent(listingId)}`

  useEffect(() => {
    if (sessionPending) {
      return
    }

    if (!viewerId) {
      const callback = new URLSearchParams({ callbackURL: checkoutPath })
      router.replace(`/login?${callback.toString()}`)
      return
    }

    const controller = new AbortController()

    async function loadCheckout() {
      try {
        const token = await getListingApiToken()
        const listing = await getPublicListingDetails(
          listingId,
          token,
          controller.signal
        )

        if (controller.signal.aborted) {
          return
        }
        if (!listing) {
          setResult({
            key: requestKey,
            error: "This listing may have been removed or is no longer available.",
            notFound: true,
          })
          return
        }
        if (listing.status !== "active") {
          setResult({
            key: requestKey,
            listing,
            error: "This listing is not available for purchase right now.",
          })
          return
        }
        if (listing.sellerId === viewerId) {
          setResult({
            key: requestKey,
            listing,
            error: "You cannot purchase your own listing.",
          })
          return
        }

        const quote = await getCheckoutQuote(
          listingId,
          token,
          controller.signal
        )
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, listing, quote })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            error:
              error instanceof Error
                ? error.message
                : "Could not load checkout details.",
          })
        }
      }
    }

    void loadCheckout()
    return () => controller.abort()
  }, [
    checkoutPath,
    listingId,
    requestKey,
    router,
    sessionPending,
    viewerId,
  ])

  // address পরিবর্তনের সময় সংশ্লিষ্ট field error সরানো হয়।
  function updateAddress(
    field: keyof CheckoutShippingAddress,
    value: string
  ) {
    setAddress((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError("")
  }

  // order তৈরি করে server-এর Stripe URL-এ browser পাঠানো হয়।
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")
    setReviewUpdatedQuote(false)

    const nextErrors = validateShippingAddress(address)
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    if (!viewerId || !currentResult?.listing || !currentResult.quote) {
      setFormError("Checkout details are not ready. Please try again.")
      return
    }

    setIsSubmitting(true)
    try {
      const token = await getListingApiToken()
      const order = await createBuyerOrder(
        listingId,
        {
          name: address.name.trim(),
          phone: address.phone.trim(),
          address: address.address.trim(),
          city: address.city.trim(),
        },
        token
      )
      const checkout = await createPaymentCheckout(
        order._id,
        token,
        paymentMethod
      )

      if (
        paymentMethod === "stripe" &&
        checkout.currency === "usd" &&
        checkout.amountMinor !== currentResult.quote.amountMinor
      ) {
        setResult({
          ...currentResult,
          quote: {
            currency: "usd",
            amountMinor: checkout.amountMinor,
          },
        })
        setReviewUpdatedQuote(true)
        setFormError(
          "The server updated the USD amount. Review the total and continue again."
        )
        return
      }

      window.location.assign(checkout.url)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not start the secure payment."
      setFormError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (sessionPending || (!viewerId && !result)) {
    return <CheckoutLoading />
  }

  if (!viewerId) {
    return <CheckoutLoading />
  }

  if (!currentResult) {
    return <CheckoutLoading />
  }
  if (currentResult.error) {
    return (
      <CheckoutLoadError
        message={currentResult.error}
        notFound={currentResult.notFound}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    )
  }
  if (!currentResult.listing || !currentResult.quote) {
    return (
      <CheckoutLoadError
        message="The server did not return complete checkout details."
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    )
  }

  const listing = currentResult.listing
  const quote = currentResult.quote
  const sellerName = listing.seller?.name || "Seller information unavailable"
  const isSslcommerz = paymentMethod === "sslcommerz"
  const gatewayLabel = isSslcommerz ? "SSLCommerz" : "Stripe"
  const displayTotal = isSslcommerz
    ? formatBdt(listing.price)
    : formatUsd(quote.amountMinor)

  return (
    <CheckoutFrame status="secure">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <div className="space-y-3">
          <Link
            href={`/listings/${encodeURIComponent(listing._id)}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to listing
          </Link>
          <div className="space-y-1.5">
            <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight sm:text-4xl">
              Secure Checkout
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Enter your delivery details, choose a payment method, then complete payment safely on {gatewayLabel}.
            </p>
          </div>
        </div>

        <ol
          aria-label="Checkout progress"
          className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-card p-3 sm:gap-4 sm:p-4"
        >
          {["Shipping Details", `${gatewayLabel} Checkout`, "Confirmation"].map(
            (step, index) => (
              <li
                key={step}
                className={`flex min-w-0 items-center gap-2 text-xs font-medium sm:gap-3 sm:text-sm ${
                  index === 0 ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <span
                  className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    index === 0
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="leading-tight">{step}</span>
              </li>
            )
          )}
        </ol>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] lg:gap-8">
          <Card className="rounded-2xl">
            <CardHeader className="px-5 pt-6 sm:px-7">
              <CardTitle className="text-xl sm:text-2xl">Shipping Address</CardTitle>
              <CardDescription>
                Your details are shared with the seller for delivery.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-5 pb-6 sm:px-7 sm:pb-7">
              {formError ? (
                <Alert
                  variant="destructive"
                  className="mb-6 p-4"
                  aria-live="polite"
                >
                  <AlertCircle className="size-4" aria-hidden="true" />
                  <AlertTitle>
                    {reviewUpdatedQuote ? "Review the updated total" : "Payment could not start"}
                  </AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}

              <form
                className="space-y-6"
                noValidate
                onSubmit={handleSubmit}
              >
                <div className="space-y-2">
                  <Label htmlFor="checkout-name">Full Name</Label>
                  <Input
                    id="checkout-name"
                    autoComplete="name"
                    value={address.name}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "checkout-name-error" : undefined
                    }
                    onChange={(event) =>
                      updateAddress("name", event.target.value)
                    }
                    placeholder="Enter your full name"
                  />
                  {fieldErrors.name ? (
                    <p id="checkout-name-error" className="text-xs text-destructive">
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkout-phone">Phone Number</Label>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    autoComplete="tel"
                    value={address.phone}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? "checkout-phone-error" : undefined
                    }
                    onChange={(event) =>
                      updateAddress("phone", event.target.value)
                    }
                    placeholder="+880 1XXX-XXXXXX"
                  />
                  {fieldErrors.phone ? (
                    <p id="checkout-phone-error" className="text-xs text-destructive">
                      {fieldErrors.phone}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Use an 11-digit local number or +880 international format.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkout-address">Street Address</Label>
                  <Textarea
                    id="checkout-address"
                    autoComplete="street-address"
                    value={address.address}
                    aria-invalid={Boolean(fieldErrors.address)}
                    aria-describedby={
                      fieldErrors.address ? "checkout-address-error" : undefined
                    }
                    onChange={(event) =>
                      updateAddress("address", event.target.value)
                    }
                    placeholder="House, road, apartment or area"
                  />
                  {fieldErrors.address ? (
                    <p id="checkout-address-error" className="text-xs text-destructive">
                      {fieldErrors.address}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkout-city">City</Label>
                  <Input
                    id="checkout-city"
                    autoComplete="address-level2"
                    value={address.city}
                    aria-invalid={Boolean(fieldErrors.city)}
                    aria-describedby={
                      fieldErrors.city ? "checkout-city-error" : undefined
                    }
                    onChange={(event) =>
                      updateAddress("city", event.target.value)
                    }
                    placeholder="Enter your city"
                  />
                  {fieldErrors.city ? (
                    <p id="checkout-city-error" className="text-xs text-destructive">
                      {fieldErrors.city}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2.5 pt-1">
                  <Label>Payment Method</Label>
                  <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === "stripe"}
                      onClick={() => {
                        setPaymentMethod("stripe")
                        setFormError("")
                      }}
                      className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors ${
                        paymentMethod === "stripe"
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border bg-card hover:bg-muted/50"
                      }`}
                    >
                      <span className="text-sm font-semibold">Stripe (USD)</span>
                      <span className="text-xs text-muted-foreground">
                        International cards · {formatUsd(quote.amountMinor)}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === "sslcommerz"}
                      onClick={() => {
                        setPaymentMethod("sslcommerz")
                        setFormError("")
                      }}
                      className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors ${
                        paymentMethod === "sslcommerz"
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border bg-card hover:bg-muted/50"
                      }`}
                    >
                      <span className="text-sm font-semibold">SSLCommerz (BDT)</span>
                      <span className="text-xs text-muted-foreground">
                        Local cards & MFS · {formatBdt(listing.price)}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    size="lg"
                    className="h-11 w-full px-5"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                        Processing payment...
                      </>
                    ) : (
                      <>
                        Pay {displayTotal} with {gatewayLabel}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    {isSslcommerz
                      ? "Your payment is securely processed in BDT by SSLCommerz (min ৳10, max ৳500,000)."
                      : "Your payment is securely processed in USD by Stripe."}
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>

          <aside className="space-y-5 lg:sticky lg:top-6">
            <Card className="rounded-2xl">
              <CardHeader className="px-5 pt-6">
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 px-5 pb-6">
                <div className="flex items-start gap-4">
                  <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-28">
                    <CatalogImage
                      src={listing.images[0] || ""}
                      alt={listing.title}
                      sizes="112px"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <h2 className="line-clamp-2 font-semibold leading-snug">
                      {listing.title}
                    </h2>
                    <p className="truncate text-sm text-muted-foreground">
                      {listing.seller?.businessName || sellerName}
                    </p>
                    {listing.category ? (
                      <Badge variant="secondary">{listing.category.name}</Badge>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span>{listing.location}</span>
                </div>

                <div className="space-y-3 border-t border-border pt-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Listing total</span>
                    <span className="font-medium tabular-nums">
                      {displayTotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
                    <span>Total due</span>
                    <span className="tabular-nums">
                      {displayTotal}
                    </span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isSslcommerz
                    ? "You will be charged the exact BDT listing price on SSLCommerz. Delivery details are saved with your order; no separate delivery fee is added."
                    : "This USD total is calculated by the server using the same fixed rate as Stripe. Delivery details are saved with your order; no separate delivery fee is added."}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl bg-primary/5 shadow-none">
              <CardContent className="flex items-start gap-3 p-5">
                <ShieldCheck
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold">Protected payment</h2>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Your payment details are entered on {gatewayLabel}&apos;s secure page and
                    are never stored by HaatNexus.
                  </p>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </CheckoutFrame>
  )
}
