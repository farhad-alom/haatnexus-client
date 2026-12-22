import Image from "next/image";
import { Container } from "@/components/shared/Container";
import { SectionTitle } from "@/components/shared/SectionTitle";
import { Card, CardContent } from "@/components/ui/card";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata(
  "About Us",
  "Learn how HaatNexus helps local communities buy and sell pre-owned goods."
);

const values = [
  {
    title: "Trust first",
    description:
      "We focus on clear listings, honest condition details, and a safer community experience.",
  },
  {
    title: "Simple for everyone",
    description:
      "HaatNexus keeps buying and selling easy, even for people using an online marketplace for the first time.",
  },
  {
    title: "Local community",
    description:
      "Pre-owned goods get a second life when nearby buyers and sellers can connect with confidence.",
  },
];

export default function AboutPage() {
  return (
    // About পেজ
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-4">
              <p className="text-sm font-semibold tracking-wide text-primary uppercase">About HaatNexus</p>
              <h1 className="font-[family-name:var(--font-heading)] text-3xl tracking-tight text-foreground sm:text-4xl">
                A trusted place for pre-owned goods
              </h1>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground">
                HaatNexus is a community marketplace where people can buy and sell used items in a simple,
                clear, and respectful way. We want every listing to feel easy to understand and every deal to
                feel safe.
              </p>
            </div>

            {/* About ছবি */}
            <div className="overflow-hidden rounded-2xl border border-border bg-muted/40">
              <Image
                src="/images/about.jpg"
                alt="People connecting through a local marketplace"
                width={900}
                height={700}
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <SectionTitle
            eyebrow="Why HaatNexus"
            title="Built for everyday buyers and sellers"
            description="The marketplace is designed to be clear, useful, and easy to trust."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {values.map((item) => (
              <Card key={item.title} className="border-border">
                <CardContent className="space-y-2 p-6">
                  <h2 className="text-lg font-semibold text-foreground">{item.title}</h2>
                  <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
