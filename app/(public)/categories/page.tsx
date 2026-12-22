import { CategoriesBrowser } from "@/components/catalog/CategoriesBrowser"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Categories",
  "Browse marketplace categories and find verified pre-owned goods."
)

// active category-গুলো public grid-এ দেখানো হয়।
export default function CategoriesPage() {
  return <CategoriesBrowser />
}
