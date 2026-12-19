import Link from "next/link";

// সাইটের সিম্পল টেক্সট/আইকন লোগো
export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
        HN
      </span>
      <span className="font-[family-name:var(--font-heading)] text-xl tracking-tight text-foreground">
        HaatNexus
      </span>
    </Link>
  );
}
