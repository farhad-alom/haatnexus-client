import Link from "next/link";
import { ShieldX } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata(
  "Access Restricted",
  "You do not have permission to view this HaatNexus page."
);

export default function UnauthorizedPage() {
  return (
    // Unauthorized access পেজ
    <main className="py-14 sm:py-20">
      <Container className="flex justify-center">
        <Card className="w-full max-w-xl border-border bg-card shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-10 text-center sm:px-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldX className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">403 • Access restricted</p>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl tracking-tight text-foreground sm:text-4xl">
              You do not have access to this page
            </h1>
            <p className="max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
              This area is only for the right account role. Please go back home or log in with the correct account.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/" className={cn(buttonVariants())}>
                Back to home
              </Link>
              <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
                Go to login
              </Link>
            </div>
          </CardContent>
        </Card>
      </Container>
    </main>
  );
}
