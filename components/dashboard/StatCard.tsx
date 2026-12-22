import { Card, CardContent } from "@/components/ui/card"

interface StatCardProps {
  label: string
  value: string
  note: string
}

// ড্যাশবোর্ডের একটি পরিসংখ্যান কার্ড দেখানো হয়।
export function StatCard({ label, value, note }: StatCardProps) {
  return (
    <Card className="h-full gap-0 rounded-xl border border-border p-5 shadow-sm">
      <CardContent className="flex flex-col p-0">
        <span className="text-sm font-semibold text-muted-foreground">
          {label}
        </span>
        <span className="font-heading text-3xl font-semibold text-foreground tabular-nums">
          {value}
        </span>
        <span className="mt-2 text-xs text-muted-foreground">{note}</span>
      </CardContent>
    </Card>
  )
}
