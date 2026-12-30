"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getProjects, getModules, type ModuleMeta, type ProjectRef } from "@/lib/content";
import { cn } from "@/lib/utils/cn";
import { CurriculumSidebar } from "./curriculum-sidebar";
import { NAV_LINKS, SiteHeader } from "./site-header";

export function AppShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const title = "বাংলায় Python Programming শিখি";
  const modules: ModuleMeta[] = getModules();
  const projects: ProjectRef[] = getProjects();

  useEffect(() => {
    if (!sidebarOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader title={title} onOpenSidebar={() => setSidebarOpen(true)} />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        <aside className="hidden w-72 shrink-0 border-r border-border/80 bg-surface/80 backdrop-blur-sm lg:block">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">
            <CurriculumSidebar
              modules={modules}
              projects={projects}
              onNavigate={() => setSidebarOpen(false)}
            />
          </div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              aria-label="নেভিগেশন বন্ধ করুন"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/50"
            />
            <aside className="absolute inset-y-0 left-0 w-80 max-w-[88vw] overflow-hidden border-r border-border bg-background shadow-[var(--shadow-md)] animate-soft-fade">
              <div className="flex h-full flex-col">
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
                  <span className="font-semibold">মেনু</span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="বন্ধ করুন"
                    className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1 hover:bg-surface-muted"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto overscroll-contain">
                  <div className="border-b border-border p-4">
                    <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      প্রধান পেজ
                    </p>
                    <ul className="space-y-1">
                      {NAV_LINKS.map((link) => {
                        const active =
                          link.href === "/"
                            ? pathname === "/"
                            : pathname === link.href || pathname.startsWith(`${link.href}/`);
                        return (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() => setSidebarOpen(false)}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "block rounded-lg px-2.5 py-2 text-sm font-medium transition-all",
                                active
                                  ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--accent)_18%,transparent)]"
                                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                              )}
                            >
                              {link.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <CurriculumSidebar
                    modules={modules}
                    projects={projects}
                    onNavigate={() => setSidebarOpen(false)}
                  />
                </div>
              </div>
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-4xl animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
