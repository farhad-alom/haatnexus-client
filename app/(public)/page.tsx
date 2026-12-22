import { HeroSection } from "@/components/home/HeroSection"
import { HomeSections } from "@/components/home/HomeSections"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata(
  "Home",
  "Discover verified pre-owned goods and trusted local sellers on HaatNexus."
)

// হোমপেজ
export default function HomePage() {
  return (
    <main>
      {/* হিরো সেকশন */}
      <HeroSection />
      <HomeSections />
    </main>
  )
}
