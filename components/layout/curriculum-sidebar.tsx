"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  chapterHref,
  lessonHref,
  moduleHref,
  projectHref,
  type ModuleMeta,
  type ProjectRef,
} from "@/lib/content";
import { cn } from "@/lib/utils/cn";

interface SidebarProps {
  modules: ModuleMeta[];
  projects: ProjectRef[];
  onNavigate?: () => void;
}

export function CurriculumSidebar({
  modules,
  projects,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(
    () => Object.fromEntries(modules.map((m) => [m.slug, true])),
  );
  const [expandedChapters, setExpandedChapters] = useState<
    Record<string, boolean>
  >({});

  const normalizedQuery = query.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    if (!normalizedQuery) return modules;
    return modules
      .map((module) => {
        const moduleMatches = module.title
          .toLowerCase()
          .includes(normalizedQuery);
        const chapters = module.chapters
          .map((chapter) => {
            const chapterMatches = chapter.title
              .toLowerCase()
              .includes(normalizedQuery);
            const lessons = chapter.lessons.filter(
              (lesson) =>
                chapterMatches ||
                lesson.title.toLowerCase().includes(normalizedQuery),
            );
            return lessons.length > 0 ? { ...chapter, lessons } : null;
          })
          .filter((chapter): chapter is NonNullable<typeof chapter> =>
            Boolean(chapter),
          );
        return moduleMatches || chapters.length > 0
          ? { ...module, chapters }
          : null;
      })
      .filter((module): module is NonNullable<typeof module> => Boolean(module));
  }, [modules, normalizedQuery]);

  function toggleModule(slug: string) {
    setExpandedModules((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }

  function toggleChapter(key: string) {
    setExpandedChapters((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <nav aria-label="পাঠক্রম নেভিগেশন" className="flex h-full min-h-0 flex-col gap-4 p-4">
      <div className="shrink-0">
        <label htmlFor="sidebar-search" className="sr-only">
          পাঠ খুঁজুন
        </label>
        <input
          id="sidebar-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="পাঠ খুঁজুন…"
          className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2 text-sm placeholder:text-muted-foreground shadow-[var(--shadow-sm)] focus:border-accent/40"
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          মডিউলসমূহ
        </p>
        <ul className="space-y-1">
          {filteredModules.map((module) => {
            const moduleActive = pathname.startsWith(moduleHref(module.slug));
            const moduleOpen = normalizedQuery
              ? true
              : (expandedModules[module.slug] ?? true);

            return (
              <li key={module.slug}>
                <div className="flex items-center gap-1">
                  <Link
                    href={moduleHref(module.slug)}
                    onClick={onNavigate}
                    className={cn(
                      "flex-1 rounded-lg px-2.5 py-2 text-sm font-semibold transition-all",
                      moduleActive
                        ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--accent)_16%,transparent)]"
                        : "hover:bg-surface-muted/70",
                    )}
                  >
                    {module.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleModule(module.slug)}
                    aria-expanded={moduleOpen}
                    aria-label={`${module.title} খুলুন/বন্ধ করুন`}
                    className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-surface"
                  >
                    {moduleOpen ? "▾" : "▸"}
                  </button>
                </div>

                {moduleOpen && (
                  <ul className="ml-3 mt-1 space-y-1 border-l border-border pl-3">
                    {module.chapters.map((chapter) => {
                      const chapterKey = `${module.slug}/${chapter.slug}`;
                      const chapterActive = pathname.startsWith(
                        chapterHref(module.slug, chapter.slug),
                      );
                      const chapterOpen = normalizedQuery
                        ? true
                        : (expandedChapters[chapterKey] ?? chapterActive);

                      return (
                        <li key={chapter.slug}>
                          <div className="flex items-center gap-1">
                            <Link
                              href={chapterHref(module.slug, chapter.slug)}
                              onClick={onNavigate}
                              className={cn(
                                "flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition-all",
                                chapterActive
                                  ? "text-accent"
                                  : "text-muted-foreground hover:bg-surface-muted/70 hover:text-foreground",
                              )}
                            >
                              {chapter.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleChapter(chapterKey)}
                              aria-expanded={chapterOpen}
                              aria-label={`${chapter.title} খুলুন/বন্ধ করুন`}
                              className="rounded px-1.5 py-1 text-xs text-muted-foreground hover:bg-surface"
                            >
                              {chapterOpen ? "▾" : "▸"}
                            </button>
                          </div>

                          {chapterOpen && (
                            <ul className="ml-2 mt-1 space-y-0.5 border-l border-border pl-2">
                              {chapter.lessons.map((lesson) => {
                                const href = lessonHref(
                                  module.slug,
                                  chapter.slug,
                                  lesson.slug,
                                );
                                const active = pathname === href;
                                return (
                                  <li key={lesson.slug}>
                                    <Link
                                      href={href}
                                      onClick={onNavigate}
                                      aria-current={active ? "page" : undefined}
                                      className={cn(
                                        "block rounded-md px-2 py-1.5 text-sm transition-all",
                                        active
                                          ? "bg-accent-soft font-semibold text-accent shadow-[inset_2px_0_0_var(--accent)]"
                                          : "text-muted-foreground hover:bg-surface-muted/70 hover:text-foreground",
                                      )}
                                    >
                                      {lesson.title}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
          {filteredModules.length === 0 && (
            <li className="px-2 py-3 text-sm text-muted-foreground">
              কোনো পাঠ পাওয়া যায়নি।
            </li>
          )}
        </ul>

        {projects.length > 0 && (
          <div className="mt-6 border-t border-border pt-4">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              প্রজেক্ট
            </p>
            <ul className="space-y-1">
              {projects.map((project) => {
                const href = projectHref(project.slug);
                const active = pathname.startsWith(href);
                return (
                  <li key={project.slug}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-surface-muted text-accent"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground",
                      )}
                    >
                      {project.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}
