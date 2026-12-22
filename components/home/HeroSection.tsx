"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, LockKeyhole, Store } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Container } from "@/components/shared/Container"

interface HomeSessionUser {
  role?: string | null
  sellerStatus?: string | null
}

// session অনুযায়ী বিক্রির উপযুক্ত গন্তব্য নির্ধারণ করা হয়।
function getStartSellingHref(user: HomeSessionUser | undefined): string {
  if (!user) return "/register"
  if (user.role === "admin") return "/dashboard/admin"
  if (user.role === "seller") return "/dashboard/seller"
  return "/dashboard/user/become-seller"
}

// নতুন হিরোতে বাজারের পরিচয়, স্থানীয় প্রমাণ ও দুইটি প্রধান কাজ দেখানো হয়।
export function HeroSection() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user as HomeSessionUser | undefined
  const sellingHref = getStartSellingHref(user)

  return (
    <section className="border-b border-border/70 bg-muted/30 py-12 sm:py-16 lg:py-20">
      <Container className="max-w-8xl">
        <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="space-y-5 sm:space-y-6">
            <p className="inline-flex rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground">
              Bangladesh&apos;s trusted pre-owned marketplace
            </p>
            <h1 className="max-w-2xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]">
              Buy and sell pre-owned goods with neighbors you trust.
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Discover inspected cameras, furniture, books, and everyday
              essentials from verified local sellers—backed by moderated
              listings and protected Stripe payments.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/listings" />}
              >
                Explore Listings{" "}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              {isPending ? (
                <Skeleton className="h-11 w-36 rounded-md" />
              ) : (
                <Button
                  size="lg"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={sellingHref} />}
                >
                  <Store className="size-4" aria-hidden="true" /> Start Selling
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-medium text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-primary" /> Verified sellers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-primary" /> Admin-moderated
                items
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LockKeyhole className="size-4 text-primary" /> Stripe-protected
                checkout
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border shadow-lg sm:rounded-3xl">
              <Image
                src="/images/hero.jpg"
                alt="A curated community exchange of pre-owned books, camera, and home goods"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 left-4 rounded-xl border border-border bg-card px-4 py-3 shadow-md sm:bottom-5 sm:left-5">
              <p className="text-xs font-semibold">
                A second life, close to home
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Thoughtful finds from local sellers
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
