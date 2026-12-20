import { Badge } from "@/components/ui/badge"

interface StatusBadgeProps {
  status: string
}

// পরিচিত workflow state-কে একরকম shadcn badge-এ দেখানো হয়।
export function StatusBadge({ status }: StatusBadgeProps) {
  const variant =
    status === "paid" ||
    status === "delivered" ||
    status === "active" ||
    status === "approved"
      ? "default"
      : status === "pending" || status === "unpaid" || status === "confirmed"
        ? "secondary"
        : status === "refunded" ||
            status === "cancelled" ||
            status === "failed" ||
            status === "rejected" ||
            status === "suspended" ||
            status === "banned"
          ? "destructive"
          : "outline"

  const label = status
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  return <Badge variant={variant}>{label}</Badge>
}
