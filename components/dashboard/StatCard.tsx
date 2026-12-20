import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: string;
  note: string;
}

// ড্যাশবোর্ডের একটি পরিসংখ্যান কার্ড দেখানো হয়।
export function StatCard({ label, value, note }: StatCardProps) {
  return (
    <Card className="gap-2 rounded-xl border border-border shadow-none">
      <CardContent className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-muted-foreground">
          {label}
        </span>
        <span className="font-heading text-3xl font-semibold tabular-nums text-foreground">
          {value}
        </span>
        <span className="text-xs text-muted-foreground">{note}</span>
      </CardContent>
    </Card>
  );
}
