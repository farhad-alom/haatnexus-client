"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, CheckCheck, Inbox } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getUserNotifications,
  markAllUserNotificationsRead,
  markUserNotificationRead,
  type UserNotification,
} from "@/lib/notifications-api"

function formatNotificationTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Recently"
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return days < 7 ? `${days}d ago` : date.toLocaleDateString()
}

// authenticated user-এর latest notification ও unread count দেখানো হয়।
export function NotificationsBell() {
  const router = useRouter()
  const [items, setItems] = useState<UserNotification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const unreadCount = items.filter((item) => !item.isRead).length

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setItems(await getUserNotifications())
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load notifications."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void loadNotifications(), 0)
    const timer = window.setInterval(() => void loadNotifications(), 60000)
    return () => {
      window.clearTimeout(initialLoad)
      window.clearInterval(timer)
    }
  }, [loadNotifications])

  // click করলে read করে নিরাপদ internal link-এ যাওয়া হয়।
  async function openNotification(item: UserNotification) {
    setBusy(true)
    if (!item.isRead) {
      try {
        await markUserNotificationRead(item._id)
        setItems((current) =>
          current.map((entry) =>
            entry._id === item._id ? { ...entry, isRead: true } : entry
          )
        )
      } catch (reason) {
        toast.error(
          reason instanceof Error
            ? reason.message
            : "Could not mark notification as read."
        )
      }
    }
    setBusy(false)
    const destination =
      item.link.startsWith("/") && !item.link.startsWith("//")
        ? item.link
        : "/dashboard/notifications"
    router.push(destination)
  }

  // সব notification-কে একবারে read করা হয়।
  async function markAllRead() {
    if (unreadCount === 0 || busy) return
    setBusy(true)
    try {
      await markAllUserNotificationsRead()
      setItems((current) => current.map((item) => ({ ...item, isRead: true })))
      toast.success("All notifications marked as read.")
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : "Could not mark notifications as read."
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            className="relative size-10 rounded-full"
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 min-w-5 justify-center rounded-full px-1 text-[10px]"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-[min(22rem,calc(100vw-1.5rem))] p-0"
      >
        <div className="flex items-center justify-between gap-3 px-3 py-2.5">
          <DropdownMenuLabel className="p-0 text-sm">
            Notifications
          </DropdownMenuLabel>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            disabled={busy || unreadCount === 0}
            onClick={() => void markAllRead()}
          >
            <CheckCheck className="size-4" /> Mark all as read
          </Button>
        </div>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-[min(26rem,70vh)] overflow-y-auto p-1">
          {loading ? (
            <div className="space-y-2 p-2" aria-label="Loading notifications">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="space-y-2 rounded-md border p-3">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-12" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-2">
              <ErrorMessage
                title="Could not load notifications"
                message={error}
                onRetry={() => void loadNotifications()}
              />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="You're all caught up"
              description="New order, payment, listing, and seller updates will appear here."
            />
          ) : (
            items.slice(0, 6).map((item) => (
              <DropdownMenuItem
                key={item._id}
                disabled={busy}
                onClick={() => void openNotification(item)}
                className={`mb-1 flex cursor-pointer flex-col items-start gap-1.5 px-3 py-2.5 whitespace-normal ${item.isRead ? "" : "bg-primary/5"}`}
              >
                <span className="line-clamp-2 text-xs leading-5">
                  {item.message}
                </span>
                <span className="flex w-full items-center justify-between text-[11px] text-muted-foreground">
                  <span>{formatNotificationTime(item.createdAt)}</span>
                  {!item.isRead ? (
                    <span className="font-medium text-primary">Unread</span>
                  ) : (
                    <span>Read</span>
                  )}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <div className="p-2">
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/dashboard/notifications" />}
            className="h-8 w-full justify-center gap-1 text-xs"
          >
            View all notifications
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
