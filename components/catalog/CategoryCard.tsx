import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { CatalogImage } from "@/components/catalog/CatalogImage"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { PublicCategory } from "@/lib/public-catalog-api"

interface CategoryCardProps {
  category: PublicCategory
}

// ক্যাটাগরি image ও বর্ণনাকে সমান উচ্চতার কার্ডে দেখানো হয়।
export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Card className="h-full gap-0 p-0">
      <div className="relative aspect-[4/3] w-full bg-muted">
        <CatalogImage
          key={category.image}
          src={category.image}
          alt={category.name}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="font-heading text-lg font-semibold">{category.name}</h2>
        <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">
          {category.description}
        </p>
        <Button
          variant="link"
          nativeButton={false}
          render={
            <Link href={`/categories/${encodeURIComponent(category._id)}`} />
          }
          className="mt-auto h-auto justify-start gap-2 px-0 pt-4"
        >
          Browse category <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  )
}
