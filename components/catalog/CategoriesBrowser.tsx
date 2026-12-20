"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Shapes } from "lucide-react"
import { CategoryCard } from "@/components/catalog/CategoryCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getPublicCategories,
  type PublicCategory,
} from "@/lib/public-catalog-api"

// category cards লোড হওয়ার সময় একই মাপের skeleton দেখানো হয়।
function CategoriesLoadingState() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Card key={index} className="h-full gap-0 p-0">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <CardContent className="space-y-3 p-5 sm:p-6">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-24" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// active category-গুলো API থেকে আনা এবং retry state-সহ grid-এ দেখানো হয়।
export function CategoriesBrowser() {
  const [categoryResult, setCategoryResult] = useState<{
    retryCount: number
    categories?: PublicCategory[]
    error?: string
  } | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const isLoading = categoryResult?.retryCount !== retryCount
  const error =
    categoryResult?.retryCount === retryCount ? categoryResult.error || "" : ""
  const categories =
    categoryResult?.retryCount === retryCount
      ? categoryResult.categories || []
      : []

  // server থেকে active category list আনা হয়।
  useEffect(() => {
    const controller = new AbortController()

    async function loadCategories() {
      try {
        const result = await getPublicCategories(controller.signal)
        if (!controller.signal.aborted) {
          setCategoryResult({ retryCount, categories: result })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setCategoryResult({
            retryCount,
            error:
              requestError instanceof Error
                ? requestError.message
                : "Could not load categories.",
          })
        }
      }
    }

    void loadCategories()
    return () => controller.abort()
  }, [retryCount])

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-6 lg:space-y-8">
        <header>
          <h1 className="font-heading text-2xl font-semibold lg:text-3xl">
            Browse by Category
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Explore verified pre-owned goods organized by everyday categories.
          </p>
        </header>

        {error ? (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Could not load categories</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              <span>{error}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRetryCount((value) => value + 1)}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : isLoading ? (
          <CategoriesLoadingState />
        ) : categories.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Shapes}
            title="No categories available"
            description="There are no active categories to browse right now."
          />
        )}
      </div>
    </main>
  )
}
