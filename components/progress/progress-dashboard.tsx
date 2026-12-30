"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { getChapters, getLessonId, getModules, lessonHref } from "@/lib/content";
import { useProgress } from "./progress-provider";

function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full bg-accent transition-all duration-300"
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

export function ProgressDashboard() {
  const { completedLessonIds, completedCount, totalLessons, percent, resetProgress } =
    useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const modules = useMemo(() => getModules(), []);
  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);

  const moduleRows = useMemo(() => {
    return modules.map((module) => {
      const chapters = getChapters(module.slug).map((chapter) => {
        const lessons = [...chapter.lessons].sort((a, b) => a.order - b.order);
        const done = lessons.filter((lesson) =>
          completedSet.has(getLessonId(module.slug, chapter.slug, lesson.slug)),
        ).length;
        return {
          chapter,
          lessons,
          done,
          total: lessons.length,
          percent: lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0,
        };
      });
      const done = chapters.reduce((sum, c) => sum + c.done, 0);
      const total = chapters.reduce((sum, c) => sum + c.total, 0);
      return {
        module,
        chapters,
        done,
        total,
        percent: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    });
  }, [modules, completedSet]);

  let nextLesson: { title: string; href: string; context: string } | null = null;
  for (const row of moduleRows) {
    for (const ch of row.chapters) {
      for (const lesson of ch.lessons) {
        const id = getLessonId(row.module.slug, ch.chapter.slug, lesson.slug);
        if (!completedSet.has(id)) {
          nextLesson = {
            title: lesson.title,
            href: lessonHref(row.module.slug, ch.chapter.slug, lesson.slug),
            context: `${row.module.title} · ${ch.chapter.title}`,
          };
          break;
        }
      }
      if (nextLesson) break;
    }
    if (nextLesson) break;
  }

  const hasProgress = completedCount > 0;
  const allComplete = totalLessons > 0 && completedCount >= totalLessons;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface-elevated p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">সামগ্রিক অগ্রগতি</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {completedCount} / {totalLessons} পাঠ সম্পন্ন
            </p>
          </div>
          <span className="text-3xl font-bold text-accent">{percent}%</span>
        </div>
        <div className="mt-4">
          <ProgressBar value={percent} label="সামগ্রিক অগ্রগতি" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">সম্পন্ন</p>
            <p className="mt-1 text-lg font-semibold">{completedCount}</p>
          </div>
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">বাকি</p>
            <p className="mt-1 text-lg font-semibold">{Math.max(0, totalLessons - completedCount)}</p>
          </div>
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">মোট পাঠ</p>
            <p className="mt-1 text-lg font-semibold">{totalLessons}</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5">
        <h2 className="text-base font-semibold">
          {allComplete ? "আপনি সব পাঠ সম্পন্ন করেছেন" : hasProgress ? "পরবর্তী পাঠ" : "শেখা শুরু করুন"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {allComplete
            ? "অভিনন্দন! প্রকাশিত সব পাঠ সম্পন্ন হয়েছে। প্রয়োজনে যেকোনো পাঠ আবার দেখে নিতে পারেন।"
            : hasProgress
              ? "যেখানে থেমেছিলেন সেখান থেকে আবার শুরু করুন।"
              : "এখনো কোনো পাঠ সম্পন্ন চিহ্নিত করা হয়নি। প্রথম পাঠ থেকে শুরু করুন।"}
        </p>
        {nextLesson ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href={nextLesson.href}
              className="inline-flex items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              {hasProgress ? "চালিয়ে যান" : "শুরু করুন"} →
            </Link>
            <div className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{nextLesson.title}</span>
              <span className="mx-2">·</span>
              <span>{nextLesson.context}</span>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <Link
              href="/learn"
              className="inline-flex items-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold transition-colors hover:border-accent"
            >
              মডিউল দেখুন
            </Link>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">মডিউল ও অধ্যায় অনুযায়ী অগ্রগতি</h2>
          <p className="text-sm text-muted-foreground">{moduleRows.length} মডিউল</p>
        </div>

        {moduleRows.map((row) => (
          <article key={row.module.slug} className="rounded-xl border border-border bg-surface-elevated p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">মডিউল {row.module.order}</p>
                <h3 className="mt-1 text-base font-semibold">
                  <Link href={`/learn/${row.module.slug}`} className="hover:text-accent hover:underline">
                    {row.module.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {row.done} / {row.total} পাঠ সম্পন্ন
                </p>
              </div>
              <span className="text-sm font-semibold text-accent">{row.percent}%</span>
            </div>
            <div className="mt-3">
              <ProgressBar value={row.percent} label={`${row.module.title} অগ্রগতি`} />
            </div>

            <div className="mt-4 space-y-4">
              {row.chapters.map((ch) => (
                <div key={ch.chapter.slug} className="rounded-lg border border-border bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/learn/${row.module.slug}/${ch.chapter.slug}`}
                        className="text-sm font-semibold hover:text-accent hover:underline"
                      >
                        {ch.chapter.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {ch.done} / {ch.total} পাঠ সম্পন্ন
                      </p>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{ch.percent}%</span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={ch.percent} label={`${ch.chapter.title} অগ্রগতি`} />
                  </div>
                  <ul className="mt-3 space-y-2">
                    {ch.lessons.map((lesson) => {
                      const id = getLessonId(row.module.slug, ch.chapter.slug, lesson.slug);
                      const done = completedSet.has(id);
                      return (
                        <li key={id} className="flex items-center justify-between gap-3 text-sm">
                          <Link
                            href={lessonHref(row.module.slug, ch.chapter.slug, lesson.slug)}
                            className="min-w-0 truncate text-muted-foreground hover:text-accent hover:underline"
                          >
                            {lesson.title}
                          </Link>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                              done
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                : "bg-surface-muted text-muted-foreground"
                            }`}
                          >
                            {done ? "সম্পন্ন" : "বাকি"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5">
        <h2 className="text-base font-semibold">অগ্রগতি রিসেট</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          আপনার পাঠ সম্পন্নের তথ্য এই ব্রাউজারের local storage-এ সংরক্ষিত থাকে। চাইলে এটি মুছে ফেলা যাবে।
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-red-300 hover:text-red-700 dark:hover:border-red-700 dark:hover:text-red-300"
            >
              অগ্রগতি রিসেট করুন
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                হ্যাঁ, রিসেট করুন
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
              >
                বাতিল
              </button>
              <span className="text-sm text-muted-foreground">এটি শুধু এই ব্রাউজারের সংরক্ষিত অগ্রগতি মুছবে।</span>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
