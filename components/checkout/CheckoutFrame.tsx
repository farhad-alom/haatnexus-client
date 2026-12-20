import type { ReactNode } from "react"
import Link from "next/link"
import { AlertCircle, CheckCircle2, LockKeyhole } from "lucide-react"

type CheckoutFrameStatus = "secure" | "success" | "cancel"

interface CheckoutFrameProps {
  children: ReactNode
  status: CheckoutFrameStatus
}

const STATUS_LABELS: Record<CheckoutFrameStatus, string> = {
  secure: "Protected Checkout",
  success: "Order Confirmed",
  cancel: "Payment Status",
}

// status অনুযায়ী checkout header-এর নিরাপদ state দেখানো হয়।
function CheckoutStatus({ status }: { status: CheckoutFrameStatus }) {
  const className =
    status === "cancel"
      ? "bg-secondary text-secondary-foreground"
      : "bg-primary/10 text-primary"

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold sm:text-sm ${className}`}
    >
      {status === "secure" ? (
        <LockKeyhole className="size-4" aria-hidden="true" />
      ) : status === "success" ? (
        <CheckCircle2 className="size-4" aria-hidden="true" />
      ) : (
        <AlertCircle className="size-4" aria-hidden="true" />
      )}
      {STATUS_LABELS[status]}
    </span>
  )
}

// checkout ও payment result পেজে সংক্ষিপ্ত public header-footer রাখা হয়।
export function CheckoutFrame({
  children,
  status,
}: CheckoutFrameProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card shadow-sm">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex min-w-0 items-center gap-2.5">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              HN
            </span>
            <span className="truncate font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
              HaatNexus
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            <CheckoutStatus status={status} />
            <Link
              href="/listings"
              className="hidden text-sm font-medium text-muted-foreground hover:text-primary sm:inline-flex"
            >
              Browse Listings
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </main>

      <footer className="border-t border-border bg-muted/50">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <span>HaatNexus · Community marketplace</span>
          <span>Protected checkout · Stripe</span>
        </div>
      </footer>
    </div>
  )
}
