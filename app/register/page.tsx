import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Join HaatNexus to buy or sell pre-owned goods in your neighborhood.",
};

// রেজিস্টার পেজ (স্প্লিট লেআউট)
export default function RegisterPage() {
  return (
    <main className="min-h-svh bg-background lg:grid lg:grid-cols-12">
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <Logo />
        <Button
          variant="link"
          nativeButton={false}
          render={<Link href="/login" />}
          className="h-auto px-1 font-semibold"
        >
          Sign in
        </Button>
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
              Join Our Neighborhood Marketplace
            </span>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-balance text-primary-foreground sm:text-4xl lg:text-[42px] lg:leading-[50px]">
              Start buying or selling with trusted neighbors
            </h2>
            <p className="max-w-prose text-base text-primary-foreground/85">
              Buyers can browse and order right away. Sellers get a verified storefront after a
              quick admin check.
            </p>
          </div>

          <div className="aspect-video overflow-hidden rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10">
            <Image
              src="/images/about.jpg"
              alt="Curated pre-owned marketplace items"
              width={1200}
              height={900}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-primary-foreground/20 pt-6">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-secondary" />
            <span className="text-sm text-primary-foreground/90">
              Clear condition labels and verified photos
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-secondary" />
            <span className="text-sm text-primary-foreground/90">
              Protected online payments until delivery
            </span>
          </div>
        </div>
      </aside>

      {/* ডান পাশের রেজিস্ট্রেশন ফর্ম প্যানেল */}
      <section className="flex flex-col items-center justify-center px-4 py-8 sm:px-6 lg:col-span-7 lg:py-12">
        <RegisterForm />
      </section>
    </main>
  );
}
