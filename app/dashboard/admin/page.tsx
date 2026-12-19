import Link from "next/link";

// অ্যাডমিন ড্যাশবোর্ড ওভারভিউ
export default function AdminDashboardOverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      {/* অপারেশনস হেডার */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
            Marketplace Operations
          </h2>
          <p className="text-sm text-muted-foreground">
            Review pending seller applications, moderate listings, and monitor platform
            transactions.
          </p>
        </div>
        <Link
          href="/dashboard/admin/sellers"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Review Sellers
        </Link>
      </section>

      {/* অ্যাডমিন স্ট্যাট কার্ড */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Pending Sellers</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-amber-700 dark:text-amber-300">
            Awaiting review
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Listings in Review</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-primary">Moderation queue</span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Paid Orders (30d)</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            0
          </span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400">
            Platform orders
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-6">
          <span className="text-xs font-semibold text-muted-foreground">Transaction Volume</span>
          <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground tabular-nums">
            $0
          </span>
          <span className="text-xs text-muted-foreground">Verified payments</span>
        </div>
      </section>

      {/* পেন্ডিং সেলার আবেদন টেবিল শেল */}
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-base font-semibold text-foreground">
            Pending Seller Applications
          </h3>
          <Link
            href="/dashboard/admin/sellers"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Open queue
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">
                  Applicant
                </th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">
                  Business Name
                </th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">
                  Submitted
                </th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-sm text-muted-foreground"
                >
                  No pending seller applications loaded yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
