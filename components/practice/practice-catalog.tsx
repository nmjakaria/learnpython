"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { getPracticeCatalog } from "@/lib/content/search";
import { getModules } from "@/lib/content";
import { useProgress } from "@/components/progress/progress-provider";

const DIFFICULTY_LABEL: Record<string, string> = {
  basic: "সহজ",
  intermediate: "মাঝারি",
  advanced: "চ্যালেঞ্জ",
};

export function PracticeCatalog() {
  const { isComplete } = useProgress();
  const items = useMemo(() => getPracticeCatalog(), []);
  const modules = useMemo(() => getModules(), []);

  const [moduleFilter, setModuleFilter] = useState("all");
  const [chapterFilter, setChapterFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");

  const chapterOptions = useMemo(() => {
    if (moduleFilter === "all") return [];
    const mod = modules.find((m) => m.slug === moduleFilter);
    return mod?.chapters ?? [];
  }, [modules, moduleFilter]);

  function onModuleChange(value: string) {
    setModuleFilter(value);
    setChapterFilter("all");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (moduleFilter !== "all" && item.moduleSlug !== moduleFilter) return false;
      if (chapterFilter !== "all" && item.chapterSlug !== chapterFilter) return false;
      if (difficultyFilter !== "all") {
        if ((item.difficulty ?? "none") !== difficultyFilter) return false;
      }
      if (statusFilter !== "all") {
        const done = isComplete(item.lessonId);
        if (statusFilter === "completed" && !done) return false;
        if (statusFilter === "incomplete" && done) return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description ?? ""} ${item.lessonTitle} ${item.moduleTitle} ${item.chapterTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, moduleFilter, chapterFilter, difficultyFilter, statusFilter, query, isComplete]);

  const counts = useMemo(() => {
    const total = items.length;
    const completedLessonItems = items.filter((i) => isComplete(i.lessonId)).length;
    return { total, completedLessonItems };
  }, [items, isComplete]);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-border bg-surface-elevated p-4 sm:p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Practice Catalog</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              বিদ্যমান lesson-এর exercise গুলো এক জায়গায়। মোট {counts.total}টি exercise ({counts.completedLessonItems}টি এমন lesson থেকে যা সম্পন্ন চিহ্নিত)।
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">মডিউল</span>
            <select
              value={moduleFilter}
              onChange={(e) => onModuleChange(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="all">সব মডিউল</option>
              {modules.map((m) => (
                <option key={m.slug} value={m.slug}>{m.title}</option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">চ্যাপ্টার</span>
            <select
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              disabled={moduleFilter === "all"}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm disabled:opacity-60"
            >
              <option value="all">সব চ্যাপ্টার</option>
              {chapterOptions.map((c) => (
                <option key={c.slug} value={c.slug}>{c.title}</option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">ডিফিকাল্টি</span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="all">সব</option>
              <option value="basic">সহজ</option>
              <option value="intermediate">মাঝারি</option>
              <option value="advanced">চ্যালেঞ্জ</option>
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Lesson স্ট্যাটাস</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="all">সব</option>
              <option value="completed">সম্পন্ন lesson</option>
              <option value="incomplete">অসম্পূর্ণ lesson</option>
            </select>
          </label>
        </div>

        <div className="mt-3">
          <label htmlFor="practice-search" className="sr-only">Exercise খুঁজুন</label>
          <input
            id="practice-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="exercise/lesson নামে খুঁজুন…"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted-foreground"
          />
        </div>
      </section>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filtered.length}টি exercise দেখানো হচ্ছে
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface-muted/40 p-6 text-sm text-muted-foreground">
          এই ফিল্টারে কোনো exercise পাওয়া যায়নি।
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => {
            const done = isComplete(item.lessonId);
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="block rounded-xl border border-border bg-surface-elevated p-4 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--shadow-md)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground break-words">
                        {item.moduleTitle} · {item.chapterTitle} · {item.lessonTitle}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-foreground break-words">{item.title}</h3>
                      {item.description && (
                        <p className="mt-1 text-sm text-muted-foreground break-words">{item.description}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {item.difficulty && (
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                          {DIFFICULTY_LABEL[item.difficulty] ?? item.difficulty}
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${done ? "bg-accent/10 text-accent" : "bg-surface-muted text-muted-foreground"}`}>
                        {done ? "Lesson সম্পন্ন" : "Lesson অসম্পূর্ণ"}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
