"use client";

import { toast } from "sonner";
import { Container } from "@/components/shared/Container";
import { SectionTitle } from "@/components/shared/SectionTitle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  // টেস্ট টোস্ট দেখানোর হ্যান্ডলার
  const handleTestToast = () => {
    toast.success("HaatNexus is ready", {
      description: "Design system and base layout are working.",
    });
  };

  return (
    <main className="py-10 sm:py-16">
      <Container className="space-y-10">
        {/* হিরো সেকশন */}
        <section className="grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <Badge variant="secondary" className="w-fit rounded-full px-3 py-1">
              Phase 4 base
            </Badge>
            <SectionTitle
              eyebrow="Trusted community marketplace"
              title="Buy and sell pre-owned goods with confidence"
              description="HaatNexus helps local buyers and sellers connect through clear listings, trusted profiles, and a warm, simple experience."
            />
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleTestToast}>Test toast</Button>
              <Button variant="outline">Explore listings soon</Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Navbar, footer, colors, fonts, and shared components are now connected.
            </p>
          </div>

          {/* ছোট তথ্য কার্ড */}
          <Card className="border-border/80 bg-muted/40">
            <CardHeader>
              <CardTitle className="text-lg">Design system check</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p><span className="font-medium text-foreground">Primary:</span> Deep teal for trust and actions.</p>
              <p><span className="font-medium text-foreground">Accent:</span> Warm amber for highlights.</p>
              <p><span className="font-medium text-foreground">Surface:</span> Soft off-white for comfortable browsing.</p>
            </CardContent>
          </Card>
        </section>
      </Container>
    </main>
  );
}
