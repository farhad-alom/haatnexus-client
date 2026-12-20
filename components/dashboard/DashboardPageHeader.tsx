import Link from "next/link"
import type { ReactNode } from "react"

interface DashboardPageHeaderProps {
  title: string
  description: string
  action?: {
    label: string
    href: string
    icon?: ReactNode
  }
}

// পেজের শিরোনাম, বর্ণনা ও ঐচ্ছিক কাজের বাটন দেখানো হয়।
export function DashboardPageHeader({
  title,
  description,
  action,
}: DashboardPageHeaderProps) {
  return (
    <section
      data-slot="dashboard-page-header"
      className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-col">
        <h2 className="font-heading text-2xl font-semibold text-foreground lg:text-3xl">
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
        >
          {action.icon}
          {action.label}
        </Link>
      ) : null}
    </section>
  )
}
