import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import {
  chapterHref,
  getModule,
  getModuleParams,
  lessonHref,
} from "@/lib/content";

type Props = { params: Promise<{ moduleSlug: string }> };

export function generateStaticParams() {
  return getModuleParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { moduleSlug } = await params;
  const courseModule = getModule(moduleSlug);
  return { title: courseModule?.title ?? "মডিউল" };
}

export default async function ModulePage({ params }: Props) {
  const { moduleSlug } = await params;
  const courseModule = getModule(moduleSlug);
  if (!courseModule) notFound();

  const chapters = [...courseModule.chapters].sort((a, b) => a.order - b.order);

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "হোম", href: "/" },
          { label: "মডিউল", href: "/learn" },
          { label: courseModule.title },
        ]}
      />
      <PageHeader
        eyebrow={courseModule.titleEn ?? `মডিউল ${courseModule.order}`}
        title={courseModule.title}
        description={courseModule.description}
      />

      <div className="space-y-8">
        {chapters.map((chapter) => {
          const lessons = [...chapter.lessons].sort((a, b) => a.order - b.order);
          return (
            <section key={chapter.slug}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">
                  <Link
                    href={chapterHref(courseModule.slug, chapter.slug)}
                    className="hover:text-accent"
                  >
                    {chapter.title}
                  </Link>
                </h2>
                <span className="text-xs text-muted-foreground">
                  {lessons.length} পাঠ
                </span>
              </div>
              {chapter.description && (
                <p className="mb-4 text-sm text-muted-foreground">
                  {chapter.description}
                </p>
              )}
              <ul className="divide-y divide-border rounded-xl border border-border bg-surface-elevated">
                {lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <Link
                      href={lessonHref(courseModule.slug, chapter.slug, lesson.slug)}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface"
                    >
                      <span className="font-medium">{lesson.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {lesson.estimatedMinutes
                          ? `${lesson.estimatedMinutes} মিনিট`
                          : "→"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
