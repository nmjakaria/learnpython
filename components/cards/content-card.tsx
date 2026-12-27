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
      className="group flex flex-col rounded-xl border border-border bg-surface-elevated p-5 transition-colors hover:border-accent"
    >
      <div className="flex items-start justify-between gap-3">
        {eyebrow && (
          <span className="text-xs font-semibold uppercase tracking-wide text-accent">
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
