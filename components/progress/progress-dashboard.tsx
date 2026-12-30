"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { applyProgressImport, downloadProgressExport, parseAndValidateProgressImport, type ImportSummary } from "@/lib/progress/transfer";
import {
  getAllLessonLocations,
  getChapters,
  getLessonId,
  getLessonQuizCount,
  getModules,
  getTotalQuizCount,
  lessonHref,
} from "@/lib/content";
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
      className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted/90"
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-accent to-info transition-all duration-500"
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

export function ProgressDashboard() {
  const {
    completedLessonIds,
    completedCount,
    totalLessons,
    percent,
    resetProgress,
    quizProgress,
    resetQuizProgress,
    notes,
    snippets,
    removeNote,
    removeSnippet,
    resetNotes,
    resetSnippets,
    streak,
    badges,
  } = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmQuizReset, setConfirmQuizReset] = useState(false);
  const [confirmNotesReset, setConfirmNotesReset] = useState(false);
  const [confirmSnippetsReset, setConfirmSnippetsReset] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<{ data: Parameters<typeof applyProgressImport>[0]; summary: ImportSummary; fileName: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const quizSummary = useMemo(() => {
    const totalQuestions = getTotalQuizCount();
    const records = Object.entries(quizProgress);
    let attemptedQuestions = 0;
    let totalAttempts = 0;
    let latestCorrect = 0;
    let latestTotal = 0;
    let bestCorrect = 0;
    let bestTotal = 0;

    for (const [, record] of records) {
      attemptedQuestions += 1;
      totalAttempts += record.attempts;
      latestCorrect += record.latestCorrect;
      latestTotal += record.latestTotal;
      bestCorrect += record.bestCorrect;
      bestTotal += record.bestTotal;
    }

    const latestPercent = latestTotal > 0 ? Math.round((latestCorrect / latestTotal) * 100) : 0;
    const bestPercent = bestTotal > 0 ? Math.round((bestCorrect / bestTotal) * 100) : 0;

    const byLesson = new Map<string, { attempted: number; attempts: number; bestCorrect: number; bestTotal: number }>();
    for (const [key, record] of records) {
      const lessonId = key.split("::")[0];
      const prev = byLesson.get(lessonId) ?? { attempted: 0, attempts: 0, bestCorrect: 0, bestTotal: 0 };
      prev.attempted += 1;
      prev.attempts += record.attempts;
      prev.bestCorrect += record.bestCorrect;
      prev.bestTotal += record.bestTotal;
      byLesson.set(lessonId, prev);
    }

    const chapterRows = moduleRows.map((row) => {
      const chapters = row.chapters.map((ch) => {
        let total = 0;
        let attempted = 0;
        let attempts = 0;
        let chapterBestCorrect = 0;
        let chapterBestTotal = 0;
        for (const lesson of ch.lessons) {
          const lessonId = getLessonId(row.module.slug, ch.chapter.slug, lesson.slug);
          total += getLessonQuizCount(row.module.slug, ch.chapter.slug, lesson.slug);
          const lessonAgg = byLesson.get(lessonId);
          if (lessonAgg) {
            attempted += lessonAgg.attempted;
            attempts += lessonAgg.attempts;
            chapterBestCorrect += lessonAgg.bestCorrect;
            chapterBestTotal += lessonAgg.bestTotal;
          }
        }
        return {
          moduleTitle: row.module.title,
          chapterTitle: ch.chapter.title,
          href: `/learn/${row.module.slug}/${ch.chapter.slug}`,
          total,
          attempted,
          attempts,
          bestCorrect: chapterBestCorrect,
          bestTotal: chapterBestTotal,
          bestPercent: chapterBestTotal > 0 ? Math.round((chapterBestCorrect / chapterBestTotal) * 100) : 0,
        };
      });
      return chapters;
    }).flat();

    return {
      totalQuestions,
      attemptedQuestions,
      totalAttempts,
      latestCorrect,
      latestTotal,
      latestPercent,
      bestCorrect,
      bestTotal,
      bestPercent,
      chapterRows,
    };
  }, [quizProgress, moduleRows]);

  const lessonTitleById = useMemo(() => {
    const map = new Map<string, { title: string; href: string; context: string }>();
    for (const loc of getAllLessonLocations()) {
      const id = getLessonId(loc.module.slug, loc.chapter.slug, loc.lesson.slug);
      map.set(id, {
        title: loc.lesson.title,
        href: lessonHref(loc.module.slug, loc.chapter.slug, loc.lesson.slug),
        context: `${loc.module.title} · ${loc.chapter.title}`,
      });
    }
    return map;
  }, []);

  const notesList = useMemo(() => {
    return Object.values(notes).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes]);

  const snippetsList = useMemo(() => {
    return Object.values(snippets).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [snippets]);

  function handleExport() {
    setImportError(null);
    setImportSuccess(null);
    try {
      const payload = downloadProgressExport();
      setExportMessage(`Export তৈরি হয়েছে (${payload.exportedAt.slice(0, 10)})।`);
    } catch {
      setExportMessage(null);
      setImportError("Export করা যায়নি। ব্রাউজার permission বা storage সমস্যা হতে পারে।");
    }
  }

  async function handleImportFile(file: File | null) {
    setImportError(null);
    setImportSuccess(null);
    setExportMessage(null);
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseAndValidateProgressImport(text);
      if (!result.ok) {
        setPendingImport(null);
        setImportError(result.error);
        return;
      }
      setPendingImport({ data: result.data, summary: result.summary, fileName: file.name });
    } catch {
      setPendingImport(null);
      setImportError("ফাইল পড়া যায়নি।");
    }
  }

  function confirmImport() {
    if (!pendingImport) return;
    try {
      applyProgressImport(pendingImport.data);
      setImportSuccess(`Import সম্পন্ন: ${pendingImport.summary.lessons} lesson, ${pendingImport.summary.quizRecords} quiz record, ${pendingImport.summary.notes} note, ${pendingImport.summary.snippets} snippet, ${pendingImport.summary.activityDays} activity day।`);
      setImportError(null);
      setPendingImport(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      setImportError("Import প্রয়োগ করা যায়নি। বর্তমান ডেটা অপরিবর্তিত রাখার চেষ্টা করা হয়েছে।");
    }
  }

  const hasProgress = completedCount > 0;
  const allComplete = totalLessons > 0 && completedCount >= totalLessons;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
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

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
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
              className="inline-flex items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:opacity-95"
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

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Learning Streak</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              একটি learning day মানে: যেদিন আপনি কমপক্ষে ১টি lesson সম্পন্ন করেছেন (local calendar day)। একই দিনে একাধিক lesson করলে streak একদিনই বাড়ে।
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">Current streak</p>
            <p className="mt-1 text-lg font-semibold">{streak.currentStreak} দিন</p>
          </div>
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">Longest streak</p>
            <p className="mt-1 text-lg font-semibold">{streak.longestStreak} দিন</p>
          </div>
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">Learning days</p>
            <p className="mt-1 text-lg font-semibold">{streak.totalLearningDays}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {streak.lastActivityDate ? `শেষ activity: ${streak.lastActivityDate}` : "এখনো কোনো lesson completion activity রেকর্ড নেই।"}
          {" "}নোট: current streak মানে শেষ activity দিন পর্যন্ত ধারাবাহিক run (local calendar date); streak lesson completion activity থেকে গণনা হয়, quiz/notes/snippets থেকে নয়।
        </p>
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Badges / Achievements</h2>
            <p className="mt-1 text-sm text-muted-foreground">আপনার existing progress এবং streak থেকে badge গণনা করা হয়।</p>
          </div>
          <span className="text-sm text-muted-foreground">{badges.filter((b) => b.earned).length}/{badges.length} অর্জিত</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {badges.map((badge) => (
            <div key={badge.id} className={`rounded-lg border p-3 ${badge.earned ? "border-accent/40 bg-accent/5" : "border-border bg-surface"}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{badge.title}</p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${badge.earned ? "bg-accent/10 text-accent" : "bg-surface-muted text-muted-foreground"}`}>
                  {badge.earned ? "অর্জিত" : "বাকি"}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{badge.description}</p>
              <p className="mt-2 text-xs text-muted-foreground"><span className="font-medium text-foreground">শর্ত:</span> {badge.requirement}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">মডিউল ও অধ্যায় অনুযায়ী অগ্রগতি</h2>
          <p className="text-sm text-muted-foreground">{moduleRows.length} মডিউল</p>
        </div>

        {moduleRows.map((row) => (
          <article key={row.module.slug} className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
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

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">কুইজ অগ্রগতি</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {quizSummary.attemptedQuestions} / {quizSummary.totalQuestions} কুইজ প্রশ্নে চেষ্টা করেছেন
            </p>
          </div>
          <span className="text-2xl font-bold text-accent">{quizSummary.bestPercent}%</span>
        </div>
        <div className="mt-4">
          <ProgressBar value={quizSummary.totalQuestions > 0 ? Math.round((quizSummary.attemptedQuestions / quizSummary.totalQuestions) * 100) : 0} label="কুইজ প্রশ্ন কভারেজ" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">চেষ্টা করা প্রশ্ন</p>
            <p className="mt-1 text-lg font-semibold">{quizSummary.attemptedQuestions}</p>
          </div>
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">মোট চেষ্টা</p>
            <p className="mt-1 text-lg font-semibold">{quizSummary.totalAttempts}</p>
          </div>
          <div className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">সেরা স্কোর</p>
            <p className="mt-1 text-lg font-semibold">
              {quizSummary.bestTotal > 0 ? `${quizSummary.bestCorrect}/${quizSummary.bestTotal}` : "—"}
            </p>
          </div>
        </div>

        {quizSummary.attemptedQuestions === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            এখনো কোনো কুইজের চেষ্টা সংরক্ষিত নেই। যেকোনো lesson-এর কুইজে উত্তর দিলেই এখানে অগ্রগতি দেখা যাবে।
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">অধ্যায় অনুযায়ী কুইজ সারাংশ</h3>
              <span className="text-xs text-muted-foreground">শেষ স্কোর: {quizSummary.latestTotal > 0 ? `${quizSummary.latestCorrect}/${quizSummary.latestTotal} (${quizSummary.latestPercent}%)` : "—"}</span>
            </div>
            <div className="space-y-2">
              {quizSummary.chapterRows.filter((row) => row.total > 0).map((row) => (
                <div key={`${row.moduleTitle}-${row.chapterTitle}`} className="rounded-lg border border-border bg-surface p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={row.href} className="text-sm font-medium hover:text-accent hover:underline">
                      {row.chapterTitle}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {row.attempted}/{row.total} প্রশ্ন চেষ্টা · সেরা {row.bestTotal > 0 ? `${row.bestCorrect}/${row.bestTotal}` : "—"}
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar
                      value={row.total > 0 ? Math.round((row.attempted / row.total) * 100) : 0}
                      label={`${row.chapterTitle} কুইজ কভারেজ`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">আমার নোট</h2>
            <p className="mt-1 text-sm text-muted-foreground">lesson অনুযায়ী সংরক্ষিত ব্যক্তিগত নোট।</p>
          </div>
          <span className="text-xs text-muted-foreground">{notesList.length} নোট</span>
        </div>
        {notesList.length === 0 ? (
          <p className="mt-4 rounded-lg bg-surface p-3 text-sm text-muted-foreground">এখনো কোনো নোট সংরক্ষিত নেই। কোনো lesson খুলে &ldquo;আমার নোট&rdquo; অংশ থেকে নোট লিখতে পারেন।</p>
        ) : (
          <div className="mt-4 space-y-3">
            {notesList.slice(0, 8).map((note) => {
              const info = lessonTitleById.get(note.lessonId);
              return (
                <div key={note.id} className="rounded-lg border border-border bg-surface p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {info ? (
                      <Link href={info.href} className="text-sm font-medium text-accent hover:underline">
                        {info.title}
                      </Link>
                    ) : (
                      <span className="text-sm font-medium text-muted-foreground">অজানা lesson</span>
                    )}
                    <span className="text-xs text-muted-foreground">{new Date(note.updatedAt).toLocaleString("bn-BD")}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{note.text.length > 180 ? `${note.text.slice(0, 180)}...` : note.text}</p>
                  <div className="mt-2">
                    <button type="button" onClick={() => removeNote(note.id)} className="text-xs font-medium text-red-600 hover:underline dark:text-red-400">মুছুন</button>
                  </div>
                </div>
              );
            })}
            {notesList.length > 8 && <p className="text-xs text-muted-foreground">আরও {notesList.length - 8}টি নোট আছে (সাম্প্রতিক ৮টি দেখানো হয়েছে)।</p>}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">সংরক্ষিত কোড স্নিপেট</h2>
            <p className="mt-1 text-sm text-muted-foreground">lesson থেকে সংরক্ষণ করা কোড স্নিপেট।</p>
          </div>
          <span className="text-xs text-muted-foreground">{snippetsList.length} স্নিপেট</span>
        </div>
        {snippetsList.length === 0 ? (
          <p className="mt-4 rounded-lg bg-surface p-3 text-sm text-muted-foreground">এখনো কোনো স্নিপেট সংরক্ষিত নেই। কোনো lesson-এর code block থেকে &ldquo;স্নিপেট সংরক্ষণ&rdquo; ব্যবহার করুন।</p>
        ) : (
          <div className="mt-4 space-y-3">
            {snippetsList.slice(0, 8).map((snippet) => {
              const info = lessonTitleById.get(snippet.lessonId);
              return (
                <div key={snippet.id} className="rounded-lg border border-border bg-surface p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{snippet.label}</p>
                      {info ? (
                        <Link href={info.href} className="text-xs text-accent hover:underline">{info.title}</Link>
                      ) : (
                        <span className="text-xs text-muted-foreground">অজানা lesson</span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(snippet.updatedAt).toLocaleString("bn-BD")}</span>
                  </div>
                  <pre dir="ltr" className="mt-2 overflow-x-auto rounded bg-code-bg p-3 font-mono text-xs text-code-fg">{snippet.code.length > 300 ? `${snippet.code.slice(0, 300)}\n...` : snippet.code}</pre>
                  <div className="mt-2">
                    <button type="button" onClick={() => removeSnippet(snippet.id)} className="text-xs font-medium text-red-600 hover:underline dark:text-red-400">সরান</button>
                  </div>
                </div>
              );
            })}
            {snippetsList.length > 8 && <p className="text-xs text-muted-foreground">আরও {snippetsList.length - 8}টি স্নিপেট আছে (সাম্প্রতিক ৮টি দেখানো হয়েছে)।</p>}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <h2 className="text-base font-semibold">Export / Import Progress</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          আপনার local progress data (lesson completion, quiz progress, notes, snippets, learning streak activity) JSON ফাইল হিসেবে export বা import করতে পারেন। Import করলে নির্বাচিত validated backup data দিয়ে এই local progress section গুলো <span className="font-medium text-foreground">replace</span> হবে (অন্য browser data স্পর্শ করবে না)।
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleExport} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:opacity-95">Export Progress</button>
          <label className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent cursor-pointer">
            Import Progress
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                void handleImportFile(file);
              }}
            />
          </label>
        </div>

        {pendingImport && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-700 dark:bg-amber-950/30">
            <p className="font-medium text-foreground">Import নিশ্চিত করুন</p>
            <p className="mt-1 text-muted-foreground">
              ফাইল: {pendingImport.fileName}. এটি import করলে বর্তমান lesson/quiz/notes/snippets/activity local data replace হবে।
            </p>
            <p className="mt-1 text-muted-foreground">
              পাওয়া যাবে: {pendingImport.summary.lessons} lesson, {pendingImport.summary.quizRecords} quiz record, {pendingImport.summary.notes} note, {pendingImport.summary.snippets} snippet, {pendingImport.summary.activityDays} activity day।
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={confirmImport} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white">হ্যাঁ, Import করুন</button>
              <button type="button" onClick={() => { setPendingImport(null); if (fileInputRef.current) fileInputRef.current.value = ""; }} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium">বাতিল</button>
            </div>
          </div>
        )}

        {exportMessage && <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">{exportMessage}</p>}
        {importSuccess && <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">{importSuccess}</p>}
        {importError && <p className="mt-3 text-sm text-red-700 dark:text-red-300">{importError}</p>}
      </section>

      <section className="rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
        <h2 className="text-base font-semibold">অগ্রগতি রিসেট</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          আপনার পাঠ সম্পন্ন এবং কুইজ অগ্রগতির তথ্য এই ব্রাউজারের local storage-এ সংরক্ষিত থাকে। চাইলে আলাদাভাবে মুছে ফেলা যাবে।
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => { setConfirmReset(true); setConfirmQuizReset(false); setConfirmNotesReset(false); setConfirmSnippetsReset(false); }}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-red-300 hover:text-red-700 dark:hover:border-red-700 dark:hover:text-red-300"
            >
              পাঠের অগ্রগতি রিসেট করুন
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50/50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <span className="text-sm text-muted-foreground">পাঠের সম্পন্ন-চিহ্ন এবং lesson-derived streak activity মুছে যাবে।</span>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                হ্যাঁ, পাঠ রিসেট করুন
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
              >
                বাতিল
              </button>
            </div>
          )}

          {!confirmQuizReset ? (
            <button
              type="button"
              onClick={() => { setConfirmQuizReset(true); setConfirmReset(false); setConfirmNotesReset(false); setConfirmSnippetsReset(false); }}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-red-300 hover:text-red-700 dark:hover:border-red-700 dark:hover:text-red-300"
            >
              কুইজ অগ্রগতি রিসেট করুন
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50/50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <span className="text-sm text-muted-foreground">কুইজের চেষ্টা/স্কোর মুছে যাবে।</span>
              <button
                type="button"
                onClick={() => {
                  resetQuizProgress();
                  setConfirmQuizReset(false);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                হ্যাঁ, কুইজ রিসেট করুন
              </button>
              <button
                type="button"
                onClick={() => setConfirmQuizReset(false)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
              >
                বাতিল
              </button>
            </div>
          )}

          {!confirmNotesReset ? (
            <button
              type="button"
              onClick={() => { setConfirmNotesReset(true); setConfirmReset(false); setConfirmQuizReset(false); setConfirmSnippetsReset(false); }}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-red-300 hover:text-red-700 dark:hover:border-red-700 dark:hover:text-red-300"
            >
              নোট রিসেট করুন
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50/50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <span className="text-sm text-muted-foreground">সব ব্যক্তিগত নোট মুছে যাবে।</span>
              <button type="button" onClick={() => { resetNotes(); setConfirmNotesReset(false); }} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90">হ্যাঁ, নোট রিসেট করুন</button>
              <button type="button" onClick={() => setConfirmNotesReset(false)} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent">বাতিল</button>
            </div>
          )}

          {!confirmSnippetsReset ? (
            <button
              type="button"
              onClick={() => { setConfirmSnippetsReset(true); setConfirmReset(false); setConfirmQuizReset(false); setConfirmNotesReset(false); }}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-red-300 hover:text-red-700 dark:hover:border-red-700 dark:hover:text-red-300"
            >
              স্নিপেট রিসেট করুন
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50/50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <span className="text-sm text-muted-foreground">সব সংরক্ষিত স্নিপেট মুছে যাবে।</span>
              <button type="button" onClick={() => { resetSnippets(); setConfirmSnippetsReset(false); }} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90">হ্যাঁ, স্নিপেট রিসেট করুন</button>
              <button type="button" onClick={() => setConfirmSnippetsReset(false)} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent">বাতিল</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
