import { HeroSection } from "@/components/home/HeroSection"
import { HomeSections } from "@/components/home/HomeSections"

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
