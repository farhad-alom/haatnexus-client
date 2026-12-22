import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// লিস্টিং কার্ড লোডিং স্কেলেটন
export function ListingCardSkeleton() {
  return (
    <Card className="h-full gap-0 overflow-hidden border-border p-0">
      <div className="aspect-[4/3] w-full">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      <CardContent className="flex flex-1 flex-col space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}
