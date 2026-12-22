"use client"

import Link from "next/link"
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"
import { useRouter } from "next/navigation"
import { Bell, CheckCheck, Inbox, MailOpen } from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getUserNotifications,
  markAllUserNotificationsRead,
  markUserNotificationRead,
  type UserNotification,
} from "@/lib/notifications-api"
import type { DashboardRole } from "@/lib/dashboard-menu"

interface NotificationsCenterProps {
  role: DashboardRole
}

function formatNotificationDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Date unavailable"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

// role অনুযায়ী পরিচিত label দেখানো হয়।
function roleLabel(role: DashboardRole): string {
  if (role === "admin") return "Admin"
  if (role === "seller") return "Seller"
  return "Buyer"
}

// সকল ভূমিকার notification-কে filter, read এবং open করা হয়।
export function NotificationsCenter({ role }: NotificationsCenterProps) {
  const router = useRouter()
  const [items, setItems] = useState<UserNotification[] | null>(null)
  const [error, setError] = useState("")
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [busyId, setBusyId] = useState("")
  const [markingAll, setMarkingAll] = useState(false)

  const load = useCallback(async () => {
    setError("")
    try {
      setItems(await getUserNotifications())
    } catch (reason) {
      setItems(null)
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load notifications."
      )
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timer)
  }, [load])

  const visibleItems = useMemo(
    () => (items || []).filter((item) => !unreadOnly || !item.isRead),
    [items, unreadOnly]
  )
  const unreadCount = (items || []).filter((item) => !item.isRead).length

  // notification open হওয়ার আগে unread item-কে read করা হয়।
  async function openNotification(item: UserNotification) {
    setBusyId(item._id)
    if (!item.isRead) {
      try {
        await markUserNotificationRead(item._id)
        setItems(
          (current) =>
            current?.map((entry) =>
              entry._id === item._id ? { ...entry, isRead: true } : entry
            ) || []
        )
      } catch (reason) {
        toast.error(
          reason instanceof Error
            ? reason.message
            : "Could not mark notification as read."
        )
      }
    }
    setBusyId("")
    const destination =
      item.link.startsWith("/") && !item.link.startsWith("//")
        ? item.link
        : "/dashboard/notifications"
    router.push(destination)
  }

  // সব unread notification read করে count refresh করা হয়।
  async function markAllRead() {
    if (unreadCount === 0 || markingAll) return
    setMarkingAll(true)
    try {
      await markAllUserNotificationsRead()
      setItems(
        (current) => current?.map((item) => ({ ...item, isRead: true })) || []
      )
      toast.success("All notifications marked as read.")
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : "Could not mark notifications as read."
      )
    } finally {
      setMarkingAll(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <DashboardPageHeader
          title="Notifications"
          description="Real-time updates across orders, payments, seller approvals, and marketplace activity."
        />
        <Button
          className="shrink-0"
          variant="outline"
          disabled={markingAll || unreadCount === 0}
          onClick={() => void markAllRead()}
        >
          <CheckCheck className="size-4" /> Mark all as read
        </Button>
      </div>

      <Card className="shadow-none">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="notifications-unread-only"
              checked={unreadOnly}
              onCheckedChange={(checked) => setUnreadOnly(checked === true)}
            />
            <Label
              htmlFor="notifications-unread-only"
              className="text-sm font-medium"
            >
              Unread only
            </Label>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <StatusBadge status={roleLabel(role)} />
            <span>{unreadCount} unread</span>
          </div>
        </CardContent>
      </Card>

      {error ? (
        <ErrorMessage
          title="Could not load notifications"
          message={error}
          onRetry={() => void load()}
        />
      ) : items === null ? (
        <Card aria-busy="true" className="shadow-none">
          <CardContent className="space-y-2 p-3 sm:p-4">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-full max-w-xl" />
                </div>
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : visibleItems.length === 0 ? (
        <EmptyState
          icon={unreadOnly ? MailOpen : Inbox}
          title={
            unreadOnly ? "No unread notifications" : "You're all caught up"
          }
          description={
            unreadOnly
              ? "There are no unread updates right now."
              : "Order, payment, listing, and seller updates will appear here."
          }
          action={
            !unreadOnly ? (
              <Button
                nativeButton={false}
                render={
                  <Link
                    href={
                      role === "admin"
                        ? "/dashboard/admin"
                        : role === "seller"
                          ? "/dashboard/seller"
                          : "/dashboard/user"
                    }
                  />
                }
              >
                Back to dashboard
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="overflow-hidden shadow-none">
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {visibleItems.map((item) => (
                <li
                  key={item._id}
                  className={`flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5 ${item.isRead ? "bg-card" : "bg-primary/[0.03]"}`}
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${item.isRead ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}
                  >
                    {item.isRead ? (
                      <MailOpen className="size-4" />
                    ) : (
                      <Bell className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <BadgeRole role={role} />
                      <span aria-hidden="true">•</span>
                      <time dateTime={item.createdAt}>
                        {formatNotificationDate(item.createdAt)}
                      </time>
                      {!item.isRead ? (
                        <span
                          className="size-1.5 rounded-full bg-primary"
                          aria-label="Unread"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm leading-6 font-medium text-foreground">
                      {item.message}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0">
                    {item.isRead ? (
                      <span className="text-xs text-muted-foreground">
                        Read
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === item._id}
                        onClick={() =>
                          void markOneRead(item, setItems, setBusyId)
                        }
                      >
                        Mark as read
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyId === item._id}
                      onClick={() => void openNotification(item)}
                    >
                      Open
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function BadgeRole({ role }: { role: DashboardRole }) {
  return <StatusBadge status={roleLabel(role)} />
}

// row-level mark read API-তে পাঠিয়ে local state আপডেট করা হয়।
async function markOneRead(
  item: UserNotification,
  setItems: Dispatch<SetStateAction<UserNotification[] | null>>,
  setBusyId: (id: string) => void
) {
  setBusyId(item._id)
  try {
    await markUserNotificationRead(item._id)
    setItems(
      (current) =>
        current?.map((entry) =>
          entry._id === item._id ? { ...entry, isRead: true } : entry
        ) || []
    )
    toast.success("Notification marked as read.")
  } catch (reason) {
    toast.error(
      reason instanceof Error
        ? reason.message
        : "Could not mark notification as read."
    )
  } finally {
    setBusyId("")
  }
}
