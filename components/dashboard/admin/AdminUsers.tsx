"use client"

import { useEffect, useState } from "react"
import {
  Ban,
  Eye,
  Search,
  ShieldCheck,
  UserRoundPlus,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { Input } from "@/components/ui/input"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  getAdminUserDetails,
  getAdminUsers,
  promoteAdminUser,
  setAdminUserBanned,
  type AdminPage,
  type AdminUser,
  type AdminUserDetails,
} from "@/lib/admin-dashboard-api"

const PAGE_SIZE = 20
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
})
const amountFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
})

type UserAction =
  | { kind: "ban" | "unban"; user: AdminUser }
  | { kind: "promote"; user: AdminUser }

// তারিখ বৈধ হলে পরিচিত ফরম্যাটে দেখানো হয়।
function formatDate(value: string | undefined): string {
  if (!value) {
    return "—"
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

// নাম থেকে avatar fallback তৈরি করা হয়।
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0] || "HN").slice(0, 2).toUpperCase()
}

// user management table, details ও account actions পরিচালনা করা হয়।
export function AdminUsers() {
  const [users, setUsers] = useState<AdminPage<AdminUser> | null>(null)
  const [error, setError] = useState("")
  const [searchText, setSearchText] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [action, setAction] = useState<UserAction | null>(null)
  const [isMutating, setIsMutating] = useState(false)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [userDetails, setUserDetails] = useState<AdminUserDetails | null>(null)
  const [detailsError, setDetailsError] = useState("")
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)

  // search input থামলে server query value হালনাগাদ করা হয়।
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim())
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchText])

  // page, search বা retry বদলালে server থেকে user list আনা হয়।
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      void getAdminUsers(search, page, PAGE_SIZE)
        .then((result) => {
          if (!active) {
            return
          }
          setUsers(result)
          setError("")
          if (result.totalPages > 0 && page > result.totalPages) {
            setPage(result.totalPages)
          }
        })
        .catch((requestError: unknown) => {
          if (!active) {
            return
          }
          setUsers(null)
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load users.",
          )
        })
        .finally(() => {
          if (active) {
            setIsLoading(false)
          }
        })
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, retry, search])

  // নির্বাচিত user-এর বিস্তারিত ও order ইতিহাস dialog-এ আনা হয়।
  async function openUserDetails(user: AdminUser) {
    setSelectedUser(user)
    setUserDetails(null)
    setDetailsError("")
    setIsLoadingDetails(true)
    try {
      const details = await getAdminUserDetails(user._id)
      setUserDetails(details)
    } catch (requestError) {
      setDetailsError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load user details.",
      )
    } finally {
      setIsLoadingDetails(false)
    }
  }

  // confirm করা user action server-এ প্রয়োগ করে list refresh করা হয়।
  async function confirmUserAction() {
    if (!action) {
      return
    }
    setIsMutating(true)
    try {
      if (action.kind === "promote") {
        await promoteAdminUser(action.user._id)
        toast.success("User promoted to seller.")
      } else {
        await setAdminUserBanned(action.user._id, action.kind === "ban")
        toast.success(action.kind === "ban" ? "User banned." : "User unbanned.")
      }
      setAction(null)
      setRetry((value) => value + 1)
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "The user update could not be completed.",
      )
    } finally {
      setIsMutating(false)
    }
  }

  const actionTitle =
    action?.kind === "promote"
      ? "Promote this user to seller?"
      : action?.kind === "ban"
        ? "Ban this account?"
        : "Unban this account?"

  const actionDescription =
    action?.kind === "promote"
      ? "This will grant seller access to the selected account."
      : action?.kind === "ban"
        ? "The user will lose access to the marketplace until unbanned."
        : "The user will be able to access the marketplace again."

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Users"
        description="Search accounts, review activity, and manage marketplace access."
      />

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="relative w-full max-w-xl">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value)
                setPage(1)
              }}
              placeholder="Search by name or email..."
              aria-label="Search users by name or email"
              className="pl-9"
            />
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {users ? `${users.total.toLocaleString("en-US")} users` : "Users"}
          </p>
        </CardContent>
      </Card>

      {error ? (
        <ErrorMessage
          title="Could not load users"
          message={error}
          onRetry={() => setRetry((value) => value + 1)}
        />
      ) : isLoading ? (
        <UsersTableSkeleton />
      ) : users?.items.length ? (
        <>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="min-w-[900px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.items.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell>
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar className="size-9 shrink-0">
                              <AvatarImage
                                src={user.profileImage}
                                alt={user.name}
                              />
                              <AvatarFallback>
                                {getInitials(user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="max-w-56 truncate font-medium">
                                {user.name}
                              </p>
                              <p className="max-w-64 truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={user.role} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={user.isBanned ? "suspended" : "active"}
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void openUserDetails(user)}
                            >
                              <Eye className="size-4" />
                              Details
                            </Button>
                            {user.role !== "admin" ? (
                              <>
                                {user.role === "user" ? (
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() =>
                                      setAction({ kind: "promote", user })
                                    }
                                  >
                                    <UserRoundPlus className="size-4" />
                                    Promote
                                  </Button>
                                ) : null}
                                <Button
                                  type="button"
                                  variant={user.isBanned ? "outline" : "destructive"}
                                  size="sm"
                                  onClick={() =>
                                    setAction({
                                      kind: user.isBanned ? "unban" : "ban",
                                      user,
                                    })
                                  }
                                >
                                  <Ban className="size-4" />
                                  {user.isBanned ? "Unban" : "Ban"}
                                </Button>
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                <ShieldCheck className="size-4" />
                                Protected
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Page {users.page} of {users.totalPages}
            </p>
            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    aria-disabled={page <= 1}
                    className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                    onClick={(event) => {
                      event.preventDefault()
                      setPage((value) => Math.max(1, value - 1))
                    }}
                  />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    aria-disabled={page >= users.totalPages}
                    className={
                      page >= users.totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      setPage((value) => Math.min(users.totalPages, value + 1))
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </>
      ) : (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try a different name or email search."
        />
      )}

      <Dialog
        open={selectedUser !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedUser(null)
            setUserDetails(null)
            setDetailsError("")
          }
        }}
      >
        <DialogContent className="max-h-[85vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedUser?.name || "User details"}</DialogTitle>
            <DialogDescription>
              Account information and order history.
            </DialogDescription>
          </DialogHeader>
          {isLoadingDetails ? (
            <div className="space-y-3">
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-48 rounded-lg" />
            </div>
          ) : detailsError ? (
            <p role="alert" className="text-sm text-destructive">
              {detailsError}
            </p>
          ) : userDetails ? (
            <div className="space-y-5">
              <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
                <p className="text-sm">
                  <span className="text-muted-foreground">Email: </span>
                  {userDetails.user.email}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Role: </span>
                  {userDetails.user.role}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Phone: </span>
                  {userDetails.user.phone || "Not provided"}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Address: </span>
                  {userDetails.user.address || "Not provided"}
                </p>
              </div>
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">Orders</h3>
                  <span className="text-sm text-muted-foreground">
                    {userDetails.orders.length} orders
                  </span>
                </div>
                {userDetails.orders.length ? (
                  <div className="overflow-x-auto rounded-lg border">
                    <Table className="min-w-[680px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Listing</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userDetails.orders.map((order) => (
                          <TableRow key={order._id}>
                            <TableCell className="font-medium">
                              #{order._id.slice(-6).toUpperCase()}
                            </TableCell>
                            <TableCell>
                              {order.buyerId === userDetails.user._id
                                ? "Purchase"
                                : "Sale"}
                            </TableCell>
                            <TableCell className="max-w-48 truncate">
                              {order.listingSnapshot?.title || "Listing"}
                            </TableCell>
                            <TableCell className="tabular-nums">
                              {amountFormatter.format(order.amount)}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                <StatusBadge status={order.status} />
                                <StatusBadge status={order.paymentStatus} />
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    This user has no orders.
                  </p>
                )}
              </section>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !isMutating) {
            setAction(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{actionTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {actionDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isMutating}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isMutating}
              variant={action?.kind === "ban" ? "destructive" : "default"}
              onClick={(event) => {
                event.preventDefault()
                void confirmUserAction()
              }}
            >
              {isMutating ? "Saving..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// user table data আসার আগে row skeleton দেখানো হয়।
function UsersTableSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-3 p-4" aria-busy="true">
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </CardContent>
    </Card>
  )
}
