"use client";

import { useEffect } from "react";
import { Container } from "@/components/shared/Container";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalErrorPage({ error, reset }: GlobalErrorProps) {
  // ডেভেলপমেন্টে এরর কনসোলে দেখানো
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    // গ্লোবাল এরর পেজ
    <main className="min-h-[50vh] py-10 sm:py-16">
      <Container className="max-w-3xl">
        <ErrorMessage
          title="Something went wrong"
          message="We could not load this page right now. Please try again."
          onRetry={reset}
        />
      </Container>
    </main>
  );
}
