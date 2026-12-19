import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

// ফন্ট সেটআপ
const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

// সাইটের বেসিক মেটাডাটা
export const metadata: Metadata = {
  title: "HaatNexus",
  description: "Community buy and sell marketplace for pre-owned goods.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        {/* থিম প্রোভাইডার দিয়ে পুরো অ্যাপ র‍্যাপ করা */}
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
