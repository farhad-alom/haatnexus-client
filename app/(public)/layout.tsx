import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { HaatAssistantWidget } from "@/components/assistant/HaatAssistantWidget";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    // পাবলিক পেজের লেআউট (Navbar + content + Footer)
    <div className="min-h-svh bg-background text-foreground">
      <Navbar />
      {children}
      <HaatAssistantWidget />
      <Footer />
    </div>
  );
}
