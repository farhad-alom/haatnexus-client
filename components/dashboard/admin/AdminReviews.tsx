"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Search, Star } from "lucide-react"
import { toast } from "sonner"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { buttonVariants } from "@/components/ui/button"
import { getAdminReviews, removeAdminReview, type AdminReview } from "@/lib/admin-dashboard-api"

const date = (value: string) => new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value))

// সব review search, rating filter এবং moderation পরিচালনা করা হয়।
export function AdminReviews() {
  const [reviews, setReviews] = useState<AdminReview[]>([])
  const [search, setSearch] = useState("")
  const [rating, setRating] = useState("all")
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState<AdminReview | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  useEffect(() => {
    getAdminReviews().then(setReviews).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load reviews.")).finally(() => setLoading(false))
  }, [])
  const filtered = useMemo(() => reviews.filter((review) => {
    const text = `${review.reviewer?.name || review.reviewerId} ${review.listing?.title || review.listingId} ${review.comment}`.toLowerCase()
    return text.includes(search.toLowerCase()) && (rating === "all" || review.rating === Number(rating))
  }), [reviews, search, rating])
  const pageSize = 10
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)

  async function remove() {
    if (!target) return
    setBusy(true)
    try {
      await removeAdminReview(target._id)
      setReviews((current) => current.filter((review) => review._id !== target._id))
      setTarget(null)
      toast.success("Review removed.")
    } catch (reason) { toast.error(reason instanceof Error ? reason.message : "Could not remove review.") }
    finally { setBusy(false) }
  }

  return <div className="space-y-6">
    <DashboardPageHeader title="Manage Reviews" description="Inspect buyer feedback, open related listings for context, and remove abusive or spam reviews." />
    <div className="rounded-xl border bg-card p-4"><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search by reviewer, seller, listing, or comment..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} /></div><Select value={rating} onValueChange={(value) => { setRating(value || "all"); setPage(1) }}><SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Ratings</SelectItem>{[5, 4, 3, 2, 1].map((value) => <SelectItem key={value} value={String(value)}>{value} Star{value === 1 ? "" : "s"}</SelectItem>)}</SelectContent></Select></div></div>
    <div className="overflow-hidden rounded-xl border bg-card">{error ? <p role="alert" className="p-6 text-sm text-destructive">{error}</p> : <div className="overflow-x-auto"><Table className="min-w-[800px]"><TableHeader><TableRow><TableHead>Reviewer</TableHead><TableHead>Seller</TableHead><TableHead>Rating</TableHead><TableHead>Comment</TableHead><TableHead>Listing</TableHead><TableHead>Date</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{loading ? <TableRow><TableCell colSpan={7} className="h-28 text-center text-muted-foreground">Loading reviews...</TableCell></TableRow> : visible.length ? visible.map((review) => <TableRow key={review._id}><TableCell className="font-medium">{review.reviewer?.name || `User ${review.reviewerId.slice(-6)}`}</TableCell><TableCell>Seller {review.sellerId.slice(-6)}</TableCell><TableCell><span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-semibold"><Star className="size-3 fill-current" />{review.rating.toFixed(1)}</span></TableCell><TableCell className="max-w-64 whitespace-normal">{review.comment}</TableCell><TableCell className="max-w-40 truncate">{review.listing?.title || `Listing ${review.listingId.slice(-6)}`}</TableCell><TableCell>{date(review.createdAt)}</TableCell><TableCell><div className="flex gap-2"><Link className={buttonVariants({ size: "sm", variant: "outline" })} href={`/listings/${encodeURIComponent(review.listingId)}`}>View Listing</Link><Button size="sm" variant="destructive" onClick={() => setTarget(review)}>Remove</Button></div></TableCell></TableRow>) : <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No reviews found.</TableCell></TableRow>}</TableBody></Table></div>}<div className="flex flex-col gap-2 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}-{Math.min(page * pageSize, filtered.length)} of {filtered.length} reviews</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="px-2 py-1">{page} / {pageCount}</span><Button size="sm" variant="outline" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Next</Button></div></div></div>
    <AlertDialog open={!!target} onOpenChange={(open) => { if (!open && !busy) setTarget(null) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Remove this review?</AlertDialogTitle><AlertDialogDescription>This will permanently remove the review from HaatNexus. Use this for abusive or spam content.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={(event) => { event.preventDefault(); void remove() }}>{busy ? "Removing..." : "Remove review"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>
}
