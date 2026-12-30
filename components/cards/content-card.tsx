import Link from "next/link";
import type { ContentStatus } from "@/lib/content/types";
import { StatusBadge } from "@/components/layout/status-badge";

export function ContentCard({
  href,
  eyebrow,
  title,
  description,
  meta,
  status,
}: {
  href: string;
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: string;
  status?: ContentStatus;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--shadow-md)]"
    >
      <div className="flex items-start justify-between gap-3">
        {eyebrow && (
          <span className="inline-flex rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
            {eyebrow}
          </span>
        )}
        {status && <StatusBadge status={status} />}
      </div>
      <h3 className="mt-2 text-lg font-semibold group-hover:text-accent">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      )}
      {meta && <p className="mt-3 text-xs text-muted-foreground">{meta}</p>}
    </Link>
  );
}
