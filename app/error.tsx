"use client"

import { useEffect } from "react"
import { Container } from "@/components/shared/Container"
import { ErrorMessage } from "@/components/shared/ErrorMessage"

interface AppErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

// route render ব্যর্থ হলে friendly retry state দেখানো হয়।
export default function AppError({ error, reset }: AppErrorProps) {
  useEffect(() => {
    console.error("Page rendering failed", error.digest || "")
  }, [error])

  return (
    <main className="py-12 sm:py-16">
      <Container className="max-w-3xl">
        <ErrorMessage
          title="This page could not be displayed"
          message="A temporary problem interrupted the page. Please try again."
          onRetry={reset}
        />
      </Container>
    </main>
  )
}
