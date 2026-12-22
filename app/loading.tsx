import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"

// route transition-এ content না এসে page skeleton দেখানো হয়।
export default function Loading() {
  return (
    <main aria-busy="true" className="min-h-[50vh] py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-64 rounded-xl" />
          ))}
        </div>
      </Container>
    </main>
  )
}
