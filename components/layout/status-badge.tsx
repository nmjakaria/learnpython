import type { ContentStatus } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

const LABELS: Record<ContentStatus, string> = {
  placeholder: "নমুনা",
  draft: "খসড়া",
  published: "প্রকাশিত",
};

const STYLES: Record<ContentStatus, string> = {
  placeholder: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  draft: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  published: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        STYLES[status],
      )}
    >
      {LABELS[status]}
    </span>
  );
}
