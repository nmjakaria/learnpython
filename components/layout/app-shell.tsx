"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getProjects, getModules, type ModuleMeta, type ProjectRef } from "@/lib/content";
import { CurriculumSidebar } from "./curriculum-sidebar";
import { SiteHeader } from "./site-header";

export function AppShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
        <aside className="hidden w-72 shrink-0 border-r border-border bg-surface lg:block">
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
            <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] border-r border-border bg-background shadow-xl">
              <div className="flex h-full flex-col">
                <div className="flex h-16 items-center justify-between border-b border-border px-4">
                  <span className="font-semibold">পাঠক্রম</span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="বন্ধ করুন"
                    className="rounded-lg border border-border px-2.5 py-1"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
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
          <div className="mx-auto max-w-4xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
