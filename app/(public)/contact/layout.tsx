import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata(
  "Contact Us",
  "Contact the HaatNexus team for help with buying, selling, or your account."
);

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
