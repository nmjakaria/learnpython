"use client";

import Link from "next/link";
import { useProgress } from "./progress-provider";

export function ProgressSummary({ compact = false }: { compact?: boolean }) {
  const { completedCount, totalLessons, percent } = useProgress();

  return (
    <section
      aria-label="অগ্রগতি"
      className="rounded-xl border border-border bg-surface-elevated p-5"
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
      >
        <div
          className="h-full rounded-full bg-accent transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            অগ্রগতি সংরক্ষণের পূর্ণ ব্যবস্থা পরবর্তী পর্যায়ে যোগ হবে।
          </span>
          <Link href="/progress" className="font-medium text-accent hover:underline">
            বিস্তারিত দেখুন →
          </Link>
        </div>
      )}
    </section>
  );
}
