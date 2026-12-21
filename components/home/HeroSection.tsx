"use client";

import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Sparkles, Store } from "lucide-react";
import { motion } from "motion/react";
import { Container } from "@/components/shared/Container";
import { Badge } from "@/components/ui/badge";

// হোমপেজের আধুনিক হিরো সেকশন কম্পোনেন্ট
export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/70 bg-background py-12 sm:py-16 lg:py-20">
      {/* পেছনের হালকা ডেকোরেটিভ গ্রেডিয়েন্ট */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-secondary/70 blur-3xl"
      />

      <Container className="relative z-10 max-w-8xl">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* বাম পাশের টেক্সট ও সিটিএ অংশ */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col gap-6 lg:col-span-6"
          >
            <Badge
              variant="secondary"
              className="w-fit gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Trusted Community Marketplace</span>
            </Badge>

            <h1 className="font-[family-name:var(--font-heading)] text-4xl font-bold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              Give quality pre-owned goods a{" "}
              <span className="text-primary">second life.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover verified neighborhood finds—from cameras and electronics to furniture and
              books—with clear condition labels and protected checkout.
            </p>

            {/* প্রাইমারি ও সেকেন্ডারি বাটন */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/listings"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span>Browse Listings</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/register"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Store className="h-4 w-4 text-primary" />
                <span>Start Selling</span>
              </Link>
            </div>

            {/* নিচের তিনটি ট্রাস্ট হাইলাইট */}
            <div className="grid grid-cols-3 gap-4 border-t border-border/80 pt-6">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">Verified Sellers</span>
                <span className="text-xs text-muted-foreground">Admin-reviewed</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">Protected Pay</span>
                <span className="text-xs text-muted-foreground">Server-checked</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">Local Pickup</span>
                <span className="text-xs text-muted-foreground">Neighborhood-first</span>
              </div>
            </div>
          </motion.div>

          {/* ডান পাশের হিরো ইমেজ ও ভাসমান ট্রাস্ট কার্ড */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl">
              <img
                src="/images/hero.jpg"
                alt="Pre-owned goods curated on HaatNexus marketplace"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent"
              />

              {/* ইমেজের নিচে ভাসমান ট্রাস্ট ব্যাজ কার্ড */}
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-background/90 p-3.5 shadow-lg backdrop-blur-md sm:right-auto sm:max-w-xs">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-foreground">
                      Admin-Reviewed Sellers
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Safe local handoffs &amp; verified photos
                    </span>
                  </div>
                </div>
                <Lock className="hidden h-4 w-4 shrink-0 text-primary sm:block" />
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
