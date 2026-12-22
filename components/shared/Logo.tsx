import Link from "next/link";
import { Store } from "lucide-react";

// সাইটের সিম্পল টেক্সট/আইকন লোগো
export function Logo() {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2">
      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Store className="size-5" aria-hidden="true" />
      </span>
      <span className="font-[family-name:var(--font-heading)] text-xl tracking-tight text-foreground">
        HaatNexus
      </span>
    </Link>
  );
}
