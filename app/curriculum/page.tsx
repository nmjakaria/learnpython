import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressSummary } from "@/components/progress/progress-summary";
import {
  chapterHref,
  getModules,
  getTotalLessonCount,
  lessonHref,
  moduleHref,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "পাঠক্রম",
};

export default function CurriculumPage() {
  const modules = getModules();

  return (
    <div>
      <Breadcrumbs items={[{ label: "হোম", href: "/" }, { label: "পাঠক্রম" }]} />
      <PageHeader
        eyebrow="রোডম্যাপ"
        title="সম্পূর্ণ পাঠক্রম"
        description="মডিউল, অধ্যায় ও পাঠের ধারাবাহিক তালিকা।"
      />

      <div className="mb-8">
        <ProgressSummary compact />
      </div>

      <div className="space-y-8">
        {modules.map((module) => {
          const chapters = [...module.chapters].sort((a, b) => a.order - b.order);
          return (
            <section
              key={module.slug}
              className="rounded-xl border border-border bg-surface-elevated p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">
                  <Link href={moduleHref(module.slug)} className="hover:text-accent">
                    {module.title}
                  </Link>
                </h2>
                <span className="text-xs font-medium text-accent">
                  {module.titleEn}
                </span>
              </div>
              {module.description && (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {module.description}
                </p>
              )}

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {chapters.map((chapter) => (
                  <div key={chapter.slug} className="rounded-lg border border-border bg-surface p-4">
                    <h3 className="font-semibold">
                      <Link
                        href={chapterHref(module.slug, chapter.slug)}
                        className="hover:text-accent"
                      >
                        {chapter.title}
                      </Link>
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {[...chapter.lessons]
                        .sort((a, b) => a.order - b.order)
                        .map((lesson) => (
                          <li key={lesson.slug}>
                            <Link
                              href={lessonHref(module.slug, chapter.slug, lesson.slug)}
                              className="text-muted-foreground hover:text-accent hover:underline"
                            >
                              {lesson.title}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        মোট {modules.length} মডিউল ও {getTotalLessonCount()} পাঠের কাঠামো প্রস্তুত।
      </p>
    </div>
  );
}
