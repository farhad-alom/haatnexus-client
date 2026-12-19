import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    // পাবলিক পেজের বেসিক লেআউট (navbar/footer পরে যোগ হবে)
    <div className="min-h-svh bg-background text-foreground">
      {children}
    </div>
  );
}
