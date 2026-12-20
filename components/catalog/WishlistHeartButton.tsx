"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Heart, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { getWishlistIds, toggleWishlistListing } from "@/lib/buyer-dashboard-api"

interface WishlistHeartButtonProps {
  listingId: string
}

interface WishlistViewer {
  id: string
}

// listing wishlist অবস্থা API থেকে আনা ও toggle করা হয়।
export function WishlistHeartButton({
  listingId,
}: WishlistHeartButtonProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const viewer = session?.user as WishlistViewer | undefined
  const [savedOwnerId, setSavedOwnerId] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const isSaved = savedOwnerId !== "" && savedOwnerId === viewer?.id

  useEffect(() => {
    let active = true
    if (!viewer?.id) {
      return
    }

    void getWishlistIds(viewer.id)
      .then((ids) => {
        if (active) {
          setSavedOwnerId(ids.includes(listingId) ? viewer.id : "")
        }
      })
      .catch(() => {
        if (active) {
          toast.error("Could not load your wishlist status.")
        }
      })
    return () => {
      active = false
    }
  }, [listingId, viewer?.id])

  async function handleToggle() {
    if (!viewer?.id) {
      router.push(`/login?callbackURL=${encodeURIComponent(pathname)}`)
      return
    }
    setIsSaving(true)
    try {
      await toggleWishlistListing(listingId, isSaved)
      setSavedOwnerId(isSaved ? "" : viewer.id)
      toast.success(isSaved ? "Removed from wishlist." : "Added to wishlist.")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update your wishlist.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isSaved}
      disabled={isPending || isSaving}
      onClick={() => void handleToggle()}
      className="rounded-full bg-background/95 shadow-sm"
    >
      {isSaving ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={`size-4 ${isSaved ? "fill-destructive text-destructive" : ""}`}
          aria-hidden="true"
        />
      )}
    </Button>
  )
}
