import Link from "next/link";
import type { ReactNode } from "react";

interface DashboardPageHeaderProps {
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
    icon?: ReactNode;
  };
}

// পেজের শিরোনাম, বর্ণনা ও ঐচ্ছিক কাজের বাটন দেখানো হয়।
export function DashboardPageHeader({
  title,
  description,
  action,
}: DashboardPageHeaderProps) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {action.icon}
          {action.label}
        </Link>
      ) : null}
    </section>
  );
}
