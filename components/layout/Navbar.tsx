"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

// হেডার নেভিগেশন কম্পোনেন্ট
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  // সার্চ সাবমিট হলে listings পেজে নিয়ে যাবে
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = search.trim();
    if (!value) {
      router.push("/listings");
      setOpen(false);
      return;
    }
    router.push(`/listings?search=${encodeURIComponent(value)}`);
    setOpen(false);
  };

  // লিংক অ্যাক্টিভ কিনা চেক
  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Logo />

        {/* ডেস্কটপ নেভিগেশন */}
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                isActive(link.href)
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* ডেস্কটপ সার্চ */}
        <form onSubmit={handleSearch} className="ml-auto hidden max-w-xs flex-1 md:block lg:max-w-sm">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search pre-owned goods..."
              className="h-10 rounded-full bg-muted/40 pl-9"
              aria-label="Search listings"
            />
          </div>
        </form>

        {/* ডেস্কটপ অথ অ্যাকশন (এখন logged out দেখানো হচ্ছে) */}
        <div className="hidden items-center gap-2 md:flex">
          {/* Phase 10: এখানে লগইন স্টেট অনুযায়ী user dropdown দেখানো হবে */}
          <Button
            variant="outline"
            onClick={() => {
              router.push("/login");
            }}
          >
            Login
          </Button>
          <Button
            onClick={() => {
              router.push("/register");
            }}
          >
            Register
          </Button>
        </div>

        {/* মোবাইল মেনু */}
        <div className="ml-auto flex items-center md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              }
            />
            <SheetContent side="right" className="w-[320px] sm:w-[360px]">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <span className="font-[family-name:var(--font-heading)] text-xl text-foreground">
                    Haat<span className="text-primary">Nexus</span>
                  </span>
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-4 pb-6">
                {/* মোবাইল সার্চ */}
                <form onSubmit={handleSearch}>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search listings..."
                      className="h-10 rounded-full bg-muted/40 pl-9"
                      aria-label="Search listings"
                    />
                  </div>
                </form>

                {/* মোবাইল নেভিগেশন লিংক */}
                <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive(link.href)
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>

                {/* মোবাইল অথ অ্যাকশন */}
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-4">
                  {/* Phase 10: এখানে লগইন স্টেট অনুযায়ী user dropdown/menu দেখানো হবে */}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                      router.push("/login");
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    onClick={() => {
                      setOpen(false);
                      router.push("/register");
                    }}
                  >
                    Register
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* ট্যাবলেট সেকেন্ডারি নেভিগেশন */}
      <div className="hidden border-t border-border/70 bg-muted/30 md:block lg:hidden">
        <nav
          className="mx-auto flex w-full max-w-7xl items-center gap-5 overflow-x-auto px-4 py-2 sm:px-6"
          aria-label="Secondary navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap text-sm font-medium transition-colors hover:text-primary",
                isActive(link.href) ? "text-primary" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
