import Link from "next/link";

export function LessonNav({
  previous,
  next,
}: {
  previous?: { href: string; title: string };
  next?: { href: string; title: string };
}) {
  return (
    <nav
      aria-label="পাঠ নেভিগেশন"
      className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
    >
      {previous ? (
        <Link
          href={previous.href}
          className="rounded-xl border border-border bg-surface-elevated p-4 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--shadow-md)]"
        >
          <span className="block text-xs text-muted-foreground">← পূর্ববর্তী পাঠ</span>
          <span className="mt-1 block font-semibold">{previous.title}</span>
        </Link>
      ) : (
        <div />
      )}
      {next && (
        <Link
          href={next.href}
          className="rounded-xl border border-border bg-surface-elevated p-4 text-right transition-colors hover:border-accent"
        >
          <span className="block text-xs text-muted-foreground">পরবর্তী পাঠ →</span>
          <span className="mt-1 block font-semibold">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
