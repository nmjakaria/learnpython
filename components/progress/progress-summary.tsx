"use client";

import Link from "next/link";
import { useProgress } from "./progress-provider";

export function ProgressSummary({
  compact = false,
  showLink = true,
}: {
  compact?: boolean;
  showLink?: boolean;
}) {
  const { completedCount, totalLessons, percent } = useProgress();

  return (
    <section
      aria-label="অগ্রগতি"
      className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">আপনার অগ্রগতি</h2>
          <p className="text-sm text-muted-foreground">
            {completedCount} / {totalLessons} পাঠ সম্পন্ন
          </p>
        </div>
        <span className="text-2xl font-bold text-accent">{percent}%</span>
      </div>

      <div
        className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="সামগ্রিক অগ্রগতি"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent to-info transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      {!compact && showLink && (
        <div className="mt-4 flex justify-end text-sm">
          <Link href="/progress" className="font-medium text-accent hover:underline">
            বিস্তারিত দেখুন →
          </Link>
        </div>
      )}
    </section>
  );
}
