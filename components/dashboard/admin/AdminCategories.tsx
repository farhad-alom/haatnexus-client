"use client"

import Image from "next/image"
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import {
  FolderTree,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminStats,
  getAdminCategories,
  updateAdminCategory,
  uploadAdminCategoryImage,
  type AdminCategory,
} from "@/lib/admin-dashboard-api"

interface CategoryFormValues {
  name: string
  description: string
  image: string
  isActive: boolean
}

const EMPTY_FORM: CategoryFormValues = {
  name: "",
  description: "",
  image: "",
  isActive: true,
}

// ফাইলকে upload API-তে পাঠানোর জন্য base64 data URL-এ রূপান্তর করা হয়।
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
        return
      }
      reject(new Error("Could not read the selected image."))
    }
    reader.onerror = () => reject(new Error("Could not read the selected image."))
    reader.readAsDataURL(file)
  })
}

// ছবি দেখানোর আগে নিরাপদ HTTP URL নিশ্চিত করা হয়।
function getSafeImageUrl(value: string): string | null {
  if (!value) {
    return null
  }
  try {
    const url = new URL(value)
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null
    }
    return url.toString()
  } catch {
    return null
  }
}

// category data লোড হওয়া পর্যন্ত table skeleton দেখানো হয়।
function CategoriesTableSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-4 p-4">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </CardContent>
    </Card>
  )
}

// admin category list, image upload এবং CRUD dialog পরিচালনা করা হয়।
export function AdminCategories() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [listingCounts, setListingCounts] = useState<Map<string, number>>(
    () => new Map(),
  )
  const [error, setError] = useState("")
  const [statsError, setStatsError] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  const [statsRetry, setStatsRetry] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null)
  const [form, setForm] = useState<CategoryFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<AdminCategory | null>(null)
  const [deleteError, setDeleteError] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)

  // সব active ও inactive category admin-এর জন্য আনা হয়।
  const loadCategories = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await getAdminCategories()
      setCategories(result)
      setError("")
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load categories.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategories()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadCategories, retry])

  // admin analytics থেকে পাওয়া category count row-তে যুক্ত করা হয়।
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void getAdminStats()
        .then((result) => {
          if (!active) {
            return
          }
          setListingCounts(
            new Map(
              result.popularCategories.map((category) => [
                category.categoryId,
                category.listings,
              ]),
            ),
          )
          setStatsError("")
        })
        .catch((requestError: unknown) => {
          if (!active) {
            return
          }
          setStatsError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load category listing counts.",
          )
        })
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [statsRetry])

  // create dialog ফাঁকা form-সহ খোলা হয়।
  function openCreateDialog() {
    setEditingCategory(null)
    setForm(EMPTY_FORM)
    setFormError("")
    setIsFormOpen(true)
  }

  // নির্বাচিত category-র বর্তমান তথ্য দিয়ে edit dialog খোলা হয়।
  function openEditDialog(category: AdminCategory) {
    setEditingCategory(category)
    setForm({
      name: category.name,
      description: category.description,
      image: category.image,
      isActive: category.isActive,
    })
    setFormError("")
    setIsFormOpen(true)
  }

  // image file যাচাই করে upload service থেকে URL নেওয়া হয়।
  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    if (!file.type.startsWith("image/")) {
      setFormError("Choose an image file.")
      event.target.value = ""
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must be under 5 MB.")
      event.target.value = ""
      return
    }

    setIsUploading(true)
    setFormError("")
    try {
      const dataUrl = await fileToBase64(file)
      const image = await uploadAdminCategoryImage(dataUrl)
      setForm((current) => ({ ...current, image }))
      toast.success("Category image uploaded.")
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload the category image."
      setFormError(message)
      toast.error(message)
    } finally {
      setIsUploading(false)
      event.target.value = ""
    }
  }

  // form validate করে category create অথবা update করা হয়।
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = form.name.trim()
    if (name.length < 2) {
      setFormError("Category name must be at least 2 characters.")
      return
    }
    if (isUploading) {
      setFormError("Wait for the image upload to finish.")
      return
    }

    setIsSaving(true)
    setFormError("")
    const input = {
      name,
      description: form.description.trim(),
      image: form.image.trim(),
      isActive: form.isActive,
    }
    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory._id, input)
        toast.success("Category updated.")
      } else {
        await createAdminCategory(input)
        toast.success("Category created.")
      }
      setIsFormOpen(false)
      setEditingCategory(null)
      setForm(EMPTY_FORM)
      setRetry((value) => value + 1)
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "The category could not be saved."
      setFormError(message)
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  // delete confirmation-এর পর server message-সহ ফলাফল দেখানো হয়।
  async function confirmDelete() {
    if (!categoryToDelete) {
      return
    }
    setIsDeleting(true)
    setDeleteError("")
    try {
      await deleteAdminCategory(categoryToDelete._id)
      toast.success("Category deleted.")
      setCategoryToDelete(null)
      setRetry((value) => value + 1)
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "The category could not be deleted."
      setDeleteError(message)
      toast.error(message)
    } finally {
      setIsDeleting(false)
    }
  }

  const formImageUrl = getSafeImageUrl(form.image)
  const tableContent = error ? (
    <ErrorMessage
      title="Could not load categories"
      message={error}
      onRetry={() => setRetry((value) => value + 1)}
    />
  ) : isLoading ? (
    <CategoriesTableSkeleton />
  ) : categories.length ? (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[28%]">Category</TableHead>
                <TableHead className="w-[36%]">Description</TableHead>
                <TableHead className="text-center">Listings</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => {
                const imageUrl = getSafeImageUrl(category.image)
                const count =
                  category.listingCount ?? listingCounts.get(category._id)
                return (
                  <TableRow key={category._id}>
                    <TableCell>
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border bg-muted">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt=""
                              fill
                              unoptimized
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <FolderTree className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                          )}
                        </div>
                        <span className="truncate font-semibold">{category.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="line-clamp-2 max-w-sm text-sm text-muted-foreground">
                        {category.description || "No description"}
                      </p>
                    </TableCell>
                    <TableCell className="text-center font-semibold">
                      {count === undefined ? "—" : count.toLocaleString("en-US")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(category)}
                        >
                          <Pencil className="size-4" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            setDeleteError("")
                            setCategoryToDelete(category)
                          }}
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  ) : (
    <EmptyState
      icon={FolderTree}
      title="No categories yet"
      description="Create a category to help buyers browse marketplace listings."
      action={
        <Button type="button" onClick={openCreateDialog}>
          <Plus className="size-4" />
          Create Category
        </Button>
      }
    />
  )

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-foreground lg:text-3xl">
            Marketplace Categories ({isLoading ? "…" : categories.length})
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Organize product discovery, upload category thumbnails, and toggle visibility.
          </p>
        </div>
        <Button type="button" onClick={openCreateDialog} className="w-full sm:w-auto">
          <Plus className="size-4" />
          Create Category
        </Button>
      </div>

      {statsError ? (
        <ErrorMessage
          title="Category listing counts are unavailable"
          message={statsError}
          onRetry={() => setStatsRetry((value) => value + 1)}
        />
      ) : null}
      {tableContent}

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          if (!open && (isSaving || isUploading)) {
            return
          }
          setIsFormOpen(open)
          if (!open && !isSaving && !isUploading) {
            setEditingCategory(null)
            setForm(EMPTY_FORM)
            setFormError("")
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Create Category"}
            </DialogTitle>
            <DialogDescription>
              Add the category details and choose whether buyers can see it.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
            <div className="space-y-2">
              <Label htmlFor="category-name">Category name</Label>
              <Input
                id="category-name"
                value={form.name}
                maxLength={80}
                required
                onChange={(event) => {
                  setForm((current) => ({ ...current, name: event.target.value }))
                  setFormError("")
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-description">Description</Label>
              <Textarea
                id="category-description"
                value={form.description}
                rows={3}
                maxLength={500}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-image">Category image</Label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {formImageUrl ? (
                  <Image
                    src={formImageUrl}
                    alt="Category preview"
                    width={112}
                    height={80}
                    unoptimized
                    className="h-20 w-28 rounded-lg border object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-28 items-center justify-center rounded-lg border border-dashed bg-muted">
                    <ImagePlus className="size-6 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <Input
                    id="category-image"
                    type="file"
                    accept="image/*"
                    disabled={isUploading || isSaving}
                    onChange={(event) => void handleImageChange(event)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Image files only, up to 5 MB.
                  </p>
                </div>
              </div>
              {isUploading ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Upload className="size-4 animate-pulse" />
                  Uploading image…
                </p>
              ) : null}
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-1">
                <Label htmlFor="category-active">Visible in marketplace</Label>
                <p className="text-xs text-muted-foreground">
                  Inactive categories are hidden from buyers.
                </p>
              </div>
              <Switch
                id="category-active"
                checked={form.isActive}
                disabled={isSaving}
                onCheckedChange={(checked) =>
                  setForm((current) => ({ ...current, isActive: checked }))
                }
              />
            </div>
            {formError ? (
              <p role="alert" className="text-sm text-destructive">
                {formError}
              </p>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving || isUploading}
                onClick={() => setIsFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving || isUploading}>
                {isSaving
                  ? "Saving…"
                  : editingCategory
                    ? "Save Changes"
                    : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={categoryToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setCategoryToDelete(null)
            setDeleteError("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this category?</AlertDialogTitle>
            <AlertDialogDescription>
              {categoryToDelete
                ? `This will delete “${categoryToDelete.name}”. Categories with existing listings cannot be deleted.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError ? (
            <p role="alert" className="text-sm text-destructive">
              {deleteError}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault()
                void confirmDelete()
              }}
            >
              {isDeleting ? "Deleting…" : "Delete Category"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
