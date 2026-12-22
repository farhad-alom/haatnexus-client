import type { Metadata } from "next"
import { Alata, Instrument_Sans, Spline_Sans_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// হেডিং ফন্ট (Alata)
const headingFont = Alata({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heading",
})

// বডি ফন্ট (Instrument Sans)
const bodyFont = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
})

// মোনো ফন্ট (কোড/আইডি দেখানোর জন্য)
const monoFont = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// সাইটের বেসিক মেটাডাটা
export const metadata: Metadata = {
  title: {
    default: "HaatNexus",
    template: "%s | HaatNexus",
  },
  description: "Community buy and sell marketplace for pre-owned goods.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        headingFont.variable,
        bodyFont.variable,
        monoFont.variable
      )}
    >
      <body>
        {/* থিম এবং টুলটিপ প্রোভাইডার দিয়ে অ্যাপ র‍্যাপ */}
        <ThemeProvider>
          <TooltipProvider>
            {children}
            {/* গ্লোবাল টোস্ট দেখানোর জায়গা */}
            <Toaster richColors position="top-right" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
