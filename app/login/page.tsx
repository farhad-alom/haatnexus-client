import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/shared/Logo";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your HaatNexus account to buy, sell, and track orders.",
};

// লগইন পেজ (স্প্লিট লেআউট, সার্ভারে Google env চেক)
export default function LoginPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <main className="min-h-svh bg-background lg:grid lg:grid-cols-12">
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <Logo />
        <Badge variant="secondary" className="gap-1.5">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Safe Login
        </Badge>
      </header>

      {/* বাম পাশের ব্র্যান্ড ও ট্রাস্ট প্যানেল */}
      <aside className="hidden flex-col justify-between gap-8 bg-primary p-8 text-primary-foreground lg:col-span-5 lg:flex lg:p-12">
        <div className="flex flex-col gap-8">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-background text-sm font-bold text-primary">
              HN
            </span>
            <span className="font-[family-name:var(--font-heading)] text-xl tracking-tight text-primary-foreground">
              HaatNexus
            </span>
          </Link>

          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              Verified Local Marketplace
            </span>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-balance text-primary-foreground sm:text-4xl lg:text-[42px] lg:leading-[50px]">
              Buy and sell pre-owned goods with peace of mind
            </h2>
            <p className="max-w-prose text-base text-primary-foreground/85">
              Sign in to track your orders, message verified neighborhood sellers, and manage your
              listings from one place.
            </p>
          </div>

          <div className="aspect-video overflow-hidden rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10">
            <Image
              src="/images/hero.jpg"
              alt="Neighbors buying and selling pre-owned goods"
              width={1200}
              height={900}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-primary-foreground/20 pt-6 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-primary-foreground">
                Admin-Reviewed Sellers
              </span>
              <span className="text-xs text-primary-foreground/80">
                Identity-checked before listing
              </span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-primary-foreground">
                Protected Checkout
              </span>
              <span className="text-xs text-primary-foreground/80">
                Server-verified payments
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ডান পাশের লগইন ফর্ম প্যানেল */}
      <section className="flex flex-col items-center justify-center px-4 py-8 sm:px-6 lg:col-span-7 lg:py-12">
        <LoginForm googleEnabled={googleEnabled} />
      </section>
    </main>
  );
}
