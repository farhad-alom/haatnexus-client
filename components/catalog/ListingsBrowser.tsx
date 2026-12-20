"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PackageSearch,
  Search,
  X,
} from "lucide-react"
import { ListingCard } from "@/components/catalog/ListingCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { ListingCardSkeleton } from "@/components/shared/ListingCardSkeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getPublicCategories,
  getPublicListings,
  type CatalogCondition,
  type PublicCategory,
  type PublicListingsPage,
} from "@/lib/public-catalog-api"

const PAGE_LIMIT = 6

interface ListingsBrowserProps {
  categoryId?: string
}

interface ActiveFilter {
  key: string
  label: string
}

// condition-এর API value-কে সহজে পড়ার মতো label করা হয়।
function getConditionLabel(condition: CatalogCondition): string {
  if (condition === "like-new") {
    return "Like New"
  }
  if (condition === "refurbished") {
    return "Refurbished"
  }
  return condition[0].toUpperCase() + condition.slice(1)
}

// API থেকে আসা page number বৈধ হলে সেটি রাখা হয়।
function getCurrentPage(value: string | null): number {
  const page = Number(value || "1")
  if (!Number.isSafeInteger(page) || page < 1) {
    return 1
  }
  return page
}

// URL filter বদলালে একই URL-এ page number বাদ দেওয়া হয়।
function updateQuery(
  router: ReturnType<typeof useRouter>,
  pathname: string,
  searchParams: ReturnType<typeof useSearchParams>,
  key: string,
  value: string
): void {
  const params = new URLSearchParams(searchParams.toString())
  if (value.trim()) {
    params.set(key, value.trim())
  } else {
    params.delete(key)
  }
  if (key !== "page") {
    params.delete("page")
  }
  const query = params.toString()
  router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
}

// category ও price সহ URL-এ থাকা active filter chips তৈরি করা হয়।
function getActiveFilters(
  searchParams: ReturnType<typeof useSearchParams>,
  categories: PublicCategory[]
): ActiveFilter[] {
  const filters: ActiveFilter[] = []
  const search = searchParams.get("search")
  const categoryId = searchParams.get("category")
  const minPrice = searchParams.get("minPrice")
  const maxPrice = searchParams.get("maxPrice")
  const condition = searchParams.get("condition")
  const location = searchParams.get("location")

  if (search) {
    filters.push({ key: "search", label: `Search: ${search}` })
  }
  if (categoryId) {
    const category = categories.find((item) => item._id === categoryId)
    filters.push({
      key: "category",
      label: `Category: ${category?.name || categoryId}`,
    })
  }
  if (minPrice || maxPrice) {
    filters.push({
      key: "price",
      label: `Price: ৳${minPrice || "0"} – ৳${maxPrice || "Any"}`,
    })
  }
  if (
    condition === "new" ||
    condition === "like-new" ||
    condition === "used" ||
    condition === "refurbished"
  ) {
    filters.push({
      key: "condition",
      label: `Condition: ${getConditionLabel(condition)}`,
    })
  }
  if (location) {
    filters.push({ key: "location", label: `Location: ${location}` })
  }
  return filters
}

// নির্বাচিত page-এর filter রেখে pagination query তৈরি করা হয়।
function navigateToPage(
  router: ReturnType<typeof useRouter>,
  pathname: string,
  searchParams: ReturnType<typeof useSearchParams>,
  page: number
): void {
  const params = new URLSearchParams(searchParams.toString())
  params.set("page", String(page))
  router.push(`${pathname}?${params.toString()}`, { scroll: false })
}

// price filter chip সরালে দুই সীমা একসঙ্গে URL থেকে বাদ দেওয়া হয়।
function removeFilter(
  router: ReturnType<typeof useRouter>,
  pathname: string,
  searchParams: ReturnType<typeof useSearchParams>,
  key: string
): void {
  if (key !== "price") {
    updateQuery(router, pathname, searchParams, key, "")
    return
  }

  const params = new URLSearchParams(searchParams.toString())
  params.delete("minPrice")
  params.delete("maxPrice")
  params.delete("page")
  const query = params.toString()
  router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
}

// filter form controls-কে URL query-এর সঙ্গে যুক্ত করা হয়।
function ListingFilters({
  categories,
  categoriesError,
  categoriesLoading,
  hideCategory,
  onRetryCategories,
  onClear,
  onUpdate,
  searchParams,
}: {
  categories: PublicCategory[]
  categoriesError: string
  categoriesLoading: boolean
  hideCategory: boolean
  onRetryCategories: () => void
  onClear: () => void
  onUpdate: (key: string, value: string) => void
  searchParams: ReturnType<typeof useSearchParams>
}) {
  const condition = searchParams.get("condition") || ""

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>Filters</CardTitle>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-xs"
          onClick={onClear}
        >
          Clear all
        </Button>
      </CardHeader>
      <CardContent className="space-y-5">
        {!hideCategory ? (
          <div className="space-y-2">
            <label
              htmlFor="listing-filter-category"
              className="text-sm font-medium"
            >
              Category
            </label>
            <NativeSelect
              id="listing-filter-category"
              className="w-full"
              value={searchParams.get("category") || ""}
              onChange={(event) => onUpdate("category", event.target.value)}
              disabled={categoriesLoading || Boolean(categoriesError)}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </NativeSelect>
            {categoriesError ? (
              <div className="space-y-1">
                <p className="text-xs text-destructive">{categoriesError}</p>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={onRetryCategories}
                >
                  Retry categories
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Price Range (BDT)</legend>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min="0"
              inputMode="decimal"
              aria-label="Minimum price"
              placeholder="Min"
              value={searchParams.get("minPrice") || ""}
              onChange={(event) => onUpdate("minPrice", event.target.value)}
            />
            <Input
              type="number"
              min="0"
              inputMode="decimal"
              aria-label="Maximum price"
              placeholder="Max"
              value={searchParams.get("maxPrice") || ""}
              onChange={(event) => onUpdate("maxPrice", event.target.value)}
            />
          </div>
        </fieldset>

        <div className="space-y-2">
          <label
            htmlFor="listing-filter-condition"
            className="text-sm font-medium"
          >
            Condition
          </label>
          <NativeSelect
            id="listing-filter-condition"
            className="w-full"
            value={condition}
            onChange={(event) => onUpdate("condition", event.target.value)}
          >
            <option value="">Any condition</option>
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </NativeSelect>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="listing-filter-location"
            className="text-sm font-medium"
          >
            Location
          </label>
          <div className="relative">
            <MapPin className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="listing-filter-location"
              placeholder="e.g. Dhaka"
              className="pl-9"
              value={searchParams.get("location") || ""}
              onChange={(event) => onUpdate("location", event.target.value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// API অপেক্ষার সময় সমান মাপের listing card skeleton দেখানো হয়।
function ListingsLoadingState() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: PAGE_LIMIT }, (_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  )
}

// URL hook প্রস্তুত হওয়ার আগে listing page-এর কাঠামোর skeleton দেখানো হয়।
export function ListingsPageSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <Card className="hidden gap-5 p-5 lg:flex">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </Card>
          <ListingsLoadingState />
        </div>
      </div>
    </main>
  )
}

// category overview, filter form ও listing result-গুলো URL থেকে পরিচালনা করা হয়।
export function ListingsBrowser({ categoryId }: ListingsBrowserProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryString = searchParams.toString()
  const currentPage = getCurrentPage(searchParams.get("page"))
  const sort = searchParams.get("sort") || "newest"
  const [categoryResult, setCategoryResult] = useState<{
    retryCount: number
    categories?: PublicCategory[]
    error?: string
  } | null>(null)
  const [categoryRetry, setCategoryRetry] = useState(0)
  const [listingsResult, setListingsResult] = useState<{
    requestKey: string
    page?: PublicListingsPage
    error?: string
  } | null>(null)
  const [listingsRetry, setListingsRetry] = useState(0)
  const requestKey = JSON.stringify([
    categoryId || "",
    queryString,
    listingsRetry,
  ])
  const categoriesLoading = categoryResult?.retryCount !== categoryRetry
  const categoriesError =
    categoryResult?.retryCount === categoryRetry
      ? categoryResult.error || ""
      : ""
  const categories =
    categoryResult?.retryCount === categoryRetry
      ? categoryResult.categories || []
      : []
  const listingsLoading = listingsResult?.requestKey !== requestKey
  const listingsError =
    listingsResult?.requestKey === requestKey ? listingsResult.error || "" : ""
  const listingsPage =
    listingsResult?.requestKey === requestKey
      ? listingsResult.page || null
      : null

  // public active category-গুলো filter ও heading-এর জন্য আনা হয়।
  useEffect(() => {
    const controller = new AbortController()

    async function loadCategories() {
      try {
        const result = await getPublicCategories(controller.signal)
        if (!controller.signal.aborted) {
          setCategoryResult({ retryCount: categoryRetry, categories: result })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setCategoryResult({
            retryCount: categoryRetry,
            error:
              error instanceof Error
                ? error.message
                : "Could not load categories.",
          })
        }
      }
    }

    void loadCategories()
    return () => controller.abort()
  }, [categoryRetry])

  // URL-এর সব filter server-এ পাঠিয়ে listing page আনা হয়।
  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams(queryString)
    params.set("limit", String(PAGE_LIMIT))
    if (categoryId) {
      params.set("category", categoryId)
    }

    async function loadListings() {
      try {
        const result = await getPublicListings(params, controller.signal)
        if (!controller.signal.aborted) {
          setListingsResult({ requestKey, page: result })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setListingsResult({
            requestKey,
            error:
              error instanceof Error
                ? error.message
                : "Could not load listings.",
          })
        }
      }
    }

    void loadListings()
    return () => controller.abort()
  }, [categoryId, listingsRetry, queryString, requestKey])

  // filter বদলালে URL update করে নতুন server query চালানো হয়।
  const handleUpdate = useCallback(
    (key: string, value: string) => {
      updateQuery(router, pathname, searchParams, key, value)
    },
    [pathname, router, searchParams]
  )

  // সব filter মুছে প্রথম page-এর ফলাফল আনা হয়।
  const handleClearAll = useCallback(() => {
    router.replace(pathname, { scroll: false })
  }, [pathname, router])

  // search form submit হলে URL-এ query সংরক্ষণ করা হয়।
  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    handleUpdate("search", String(formData.get("search") || ""))
  }

  const category = categories.find((item) => item._id === categoryId)
  const activeFilters = categoryId
    ? getActiveFilters(searchParams, categories).filter(
        (filter) => filter.key !== "category"
      )
    : getActiveFilters(searchParams, categories)

  // category API-তে অচেনা id থাকলে পরিষ্কার empty state দেখানো হয়।
  if (categoryId && !categoriesLoading && !categoriesError && !category) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={PackageSearch}
          title="Category not found"
          description="This category is unavailable or has been removed."
          action={
            <Button nativeButton={false} render={<Link href="/categories" />}>
              Browse categories
            </Button>
          }
        />
      </main>
    )
  }

  const page = listingsPage?.page || currentPage
  const total = listingsPage?.total || 0
  const firstItem = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1
  const lastItem = Math.min(page * PAGE_LIMIT, total)
  const totalPages = listingsPage?.totalPages || 0
  const firstPageNumber = Math.max(1, Math.min(page - 2, totalPages - 4))
  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => firstPageNumber + index
  )

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-6 lg:space-y-8">
        {categoryId ? (
          <header className="space-y-3">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm"
            >
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
              <ChevronRight className="size-4" aria-hidden="true" />
              <Link href="/categories" className="hover:text-primary">
                Categories
              </Link>
              <ChevronRight className="size-4" aria-hidden="true" />
              <span className="text-foreground">
                {category?.name || "Category"}
              </span>
            </nav>
            {category ? (
              <>
                <h1 className="font-heading text-2xl font-semibold lg:text-3xl">
                  {category.name}
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                  {category.description}
                </p>
              </>
            ) : categoriesError ? (
              <h1 className="font-heading text-2xl font-semibold lg:text-3xl">
                Category listings
              </h1>
            ) : (
              <div className="space-y-2">
                <div className="h-8 w-64 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full max-w-lg animate-pulse rounded bg-muted" />
              </div>
            )}
          </header>
        ) : (
          <header className="space-y-5">
            <div>
              <h1 className="font-heading text-2xl font-semibold lg:text-3xl">
                Browse Listings
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                Explore pre-owned goods from verified local sellers across
                Bangladesh with protected checkout.
              </p>
            </div>
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:flex-row"
            >
              <div className="relative min-w-0 flex-1">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  key={searchParams.get("search") || ""}
                  type="search"
                  name="search"
                  defaultValue={searchParams.get("search") || ""}
                  placeholder="What are you looking for? (e.g. Fujifilm camera, oak chair, lamp)"
                  className="h-11 border-0 bg-muted/40 pl-10 shadow-none"
                  aria-label="Search listings"
                />
              </div>
              <Button type="submit" className="h-11 px-5 sm:w-auto">
                Search
              </Button>
            </form>
          </header>
        )}

        {categoriesError && categoryId ? (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Could not load this category</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              <span>{categoriesError}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCategoryRetry((value) => value + 1)}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <ListingFilters
            categories={categories}
            categoriesError={categoriesError}
            categoriesLoading={categoriesLoading}
            hideCategory={Boolean(categoryId)}
            onRetryCategories={() => setCategoryRetry((value) => value + 1)}
            onClear={handleClearAll}
            onUpdate={handleUpdate}
            searchParams={searchParams}
          />

          <section aria-label="Listing results" className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {listingsPage ? (
                  categoryId ? (
                    <>
                      Showing{" "}
                      <span className="font-semibold text-foreground">
                        {firstItem}–{lastItem}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-foreground">
                        {total}
                      </span>{" "}
                      items
                      {category ? ` in ${category.name}` : ""}
                    </>
                  ) : (
                    <>
                      Showing{" "}
                      <span className="font-semibold text-foreground">
                        {firstItem}–{lastItem}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-foreground">
                        {total}
                      </span>{" "}
                      listings
                    </>
                  )
                ) : (
                  "Loading listings..."
                )}
              </p>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="listing-sort"
                  className="text-xs whitespace-nowrap text-muted-foreground"
                >
                  Sort by
                </label>
                <NativeSelect
                  id="listing-sort"
                  className="w-40"
                  size="sm"
                  value={sort}
                  onChange={(event) => handleUpdate("sort", event.target.value)}
                >
                  <option value="newest">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="popular">Most Popular</option>
                </NativeSelect>
              </div>
            </div>

            {activeFilters.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {activeFilters.map((filter) => (
                  <Badge
                    key={filter.key}
                    variant="secondary"
                    className="gap-1.5 border border-primary/15 bg-primary/10 text-primary"
                  >
                    {filter.label}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Remove ${filter.label} filter`}
                      className="size-5 rounded-full p-0 text-primary hover:bg-primary/10"
                      onClick={() =>
                        removeFilter(router, pathname, searchParams, filter.key)
                      }
                    >
                      <X className="size-3" />
                    </Button>
                  </Badge>
                ))}
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={handleClearAll}
                >
                  Clear all
                </Button>
              </div>
            ) : null}

            {listingsError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Could not load listings</AlertTitle>
                <AlertDescription className="flex flex-wrap items-center gap-3">
                  <span>{listingsError}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setListingsRetry((value) => value + 1)}
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            ) : listingsLoading ? (
              <ListingsLoadingState />
            ) : listingsPage && listingsPage.items.length > 0 ? (
              <>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {listingsPage.items.map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                  ))}
                </div>
                {totalPages > 1 ? (
                  <nav
                    aria-label="Listings pagination"
                    className="flex flex-wrap items-center justify-center gap-2 pt-2"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() =>
                        navigateToPage(
                          router,
                          pathname,
                          searchParams,
                          Math.max(1, page - 1)
                        )
                      }
                    >
                      <ChevronLeft className="size-4" />
                      Previous
                    </Button>
                    {pageNumbers.map((pageNumber) => (
                      <Button
                        key={pageNumber}
                        type="button"
                        variant={pageNumber === page ? "default" : "outline"}
                        size="sm"
                        aria-current={pageNumber === page ? "page" : undefined}
                        onClick={() =>
                          navigateToPage(
                            router,
                            pathname,
                            searchParams,
                            pageNumber
                          )
                        }
                      >
                        {pageNumber}
                      </Button>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() =>
                        navigateToPage(
                          router,
                          pathname,
                          searchParams,
                          Math.min(totalPages, page + 1)
                        )
                      }
                    >
                      Next
                      <ChevronRight className="size-4" />
                    </Button>
                  </nav>
                ) : null}
              </>
            ) : (
              <EmptyState
                icon={PackageSearch}
                title="No matching listings found"
                description="Try widening your price range or clearing active filters."
                action={
                  activeFilters.length > 0 ? (
                    <Button type="button" onClick={handleClearAll}>
                      Clear All Filters
                    </Button>
                  ) : undefined
                }
              />
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
