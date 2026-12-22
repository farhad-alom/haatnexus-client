import { Badge } from "@/components/ui/badge"

interface StatusBadgeProps {
  status: string
}

// পরিচিত workflow state-কে একরকম shadcn badge-এ দেখানো হয়।
export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.toLowerCase()
  const variant =
    normalized === "paid" ||
    normalized === "delivered" ||
    normalized === "active" ||
    normalized === "approved"
      ? "default"
      : normalized === "cancelled" ||
          normalized === "refunded" ||
          normalized === "failed" ||
          normalized === "rejected" ||
          normalized === "banned"
        ? "destructive"
        : normalized === "sold" || normalized === "suspended"
          ? "outline"
          : "secondary"

  const toneClass =
    normalized === "pending" ||
    normalized === "unpaid" ||
    normalized === "pending-review"
      ? "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-200"
      : normalized === "confirmed" || normalized === "processing"
        ? "border-sky-500/25 bg-sky-500/10 text-sky-800 dark:text-sky-200"
        : normalized === "shipped"
          ? "border-cyan-500/25 bg-cyan-500/10 text-cyan-800 dark:text-cyan-200"
          : normalized === "delivered" ||
              normalized === "paid" ||
              normalized === "active" ||
              normalized === "approved"
            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
            : normalized === "cancelled" ||
                normalized === "refunded" ||
                normalized === "failed" ||
                normalized === "rejected" ||
                normalized === "banned"
              ? "border-rose-500/25 bg-rose-500/10 text-rose-800 dark:text-rose-200"
              : undefined

  const label = status
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  const displayLabel =
    normalized === "pending-review" ? "Pending Review" : label

  return (
    <Badge variant={variant} className={toneClass}>
      {displayLabel}
    </Badge>
  )
}
