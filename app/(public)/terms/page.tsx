import Link from "next/link";
import { Container } from "@/components/shared/Container";
import { SectionTitle } from "@/components/shared/SectionTitle";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata(
  "Terms and Conditions",
  "Read the terms and community rules for using HaatNexus."
);

const termsSections = [
  {
    title: "1. Using HaatNexus",
    text: "HaatNexus is a community marketplace for pre-owned goods. By using this website, you agree to use it lawfully and respectfully.",
  },
  {
    title: "2. Accounts and roles",
    text: "Buyers can register and place orders. Sellers must be approved before publishing listings. Users are responsible for keeping their account information accurate.",
  },
  {
    title: "3. Listings and moderation",
    text: "Listings must be honest and clear. HaatNexus may review, approve, reject, or remove listings that break marketplace rules or contain inappropriate content.",
  },
  {
    title: "4. Orders and payments",
    text: "Order and payment status are tracked inside the platform. Payments should only be made through the official checkout flow shown on HaatNexus.",
  },
  {
    title: "5. Reviews and community behavior",
    text: "Reviews should be fair and based on real orders. Harassment, fraud, and misleading information are not allowed.",
  },
];

export default function TermsPage() {
  return (
    // Terms and Conditions পেজ
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <SectionTitle
          eyebrow="Legal"
          title="Terms and Conditions"
          description="Simple rules to keep buying and selling safe and fair for everyone."
        />

        <div className="space-y-4">
          {termsSections.map((section) => (
            <section key={section.title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">{section.text}</p>
            </section>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          Need help? <Link href="/contact" className="font-medium text-primary hover:underline">Contact us</Link>.
        </p>
      </Container>
    </main>
  );
}
