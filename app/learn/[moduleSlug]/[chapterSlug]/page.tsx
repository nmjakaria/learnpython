import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import {
  getChapter,
  getChapterParams,
  lessonHref,
  moduleHref,
} from "@/lib/content";

type Props = { params: Promise<{ moduleSlug: string; chapterSlug: string }> };

export function generateStaticParams() {
  return getChapterParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { moduleSlug, chapterSlug } = await params;
  const found = getChapter(moduleSlug, chapterSlug);
  return { title: found?.chapter.title ?? "অধ্যায়" };
}

export default async function ChapterPage({ params }: Props) {
  const { moduleSlug, chapterSlug } = await params;
  const found = getChapter(moduleSlug, chapterSlug);
  if (!found) notFound();

  const { module, chapter } = found;
  const lessons = [...chapter.lessons].sort((a, b) => a.order - b.order);

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "হোম", href: "/" },
          { label: "মডিউল", href: "/learn" },
          { label: module.title, href: moduleHref(module.slug) },
          { label: chapter.title },
        ]}
      />
      <PageHeader
        eyebrow={module.title}
        title={chapter.title}
        description={chapter.description}
      />

      <ul className="space-y-3">
        {lessons.map((lesson) => (
          <li key={lesson.slug}>
            <Link
              href={lessonHref(module.slug, chapter.slug, lesson.slug)}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-5 transition-colors hover:border-accent"
            >
              <div>
                <h2 className="font-semibold">{lesson.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lesson.estimatedMinutes
                    ? `আনুমানিক ${lesson.estimatedMinutes} মিনিট`
                    : "পাঠ"}
                </p>
              </div>
              {lesson.status && <StatusBadge status={lesson.status} />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
