import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    // 404 not found পেজ
    <main className="min-h-svh bg-background px-4 py-16 sm:py-24">
      <Container className="flex justify-center">
        <Card className="w-full max-w-2xl border-border bg-card shadow-sm">
          <CardContent className="flex flex-col items-center gap-5 px-6 py-12 text-center sm:px-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FileQuestion className="h-8 w-8" />
            </div>
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">404 • Page not found</p>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl tracking-tight text-foreground sm:text-4xl">
              This page could not be found
            </h1>
            <p className="max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
              The page you are looking for may have been moved, removed, or the link may be incorrect.
            </p>
            <Link href="/" className={cn(buttonVariants(), "mt-2")}>
              Back to home
            </Link>
          </CardContent>
        </Card>
      </Container>
    </main>
  );
}
