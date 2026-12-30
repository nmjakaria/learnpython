import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlockRenderer } from "@/components/content/block-renderer";
import { Exercise } from "@/components/content/exercise";
import { LessonNav } from "@/components/content/lesson-nav";
import { Quiz } from "@/components/content/quiz";
import { SummaryCard } from "@/components/content/summary-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import { LessonCompleteButton } from "@/components/progress/lesson-complete-button";
import { LessonNotes } from "@/components/progress/lesson-notes";
import {
  getLessonBreadcrumbs,
  getLessonDocument,
  getLessonId,
  getLessonLocation,
  getLessonParams,
} from "@/lib/content";

type Props = {
  params: Promise<{
    moduleSlug: string;
    chapterSlug: string;
    lessonSlug: string;
  }>;
};

export function generateStaticParams() {
  return getLessonParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { moduleSlug, chapterSlug, lessonSlug } = await params;
  const document = getLessonDocument(moduleSlug, chapterSlug, lessonSlug);
  return { title: document?.title ?? "পাঠ" };
}

export default async function LessonPage({ params }: Props) {
  const { moduleSlug, chapterSlug, lessonSlug } = await params;
  const location = getLessonLocation(moduleSlug, chapterSlug, lessonSlug);
  const document = getLessonDocument(moduleSlug, chapterSlug, lessonSlug);
  if (!location || !document) notFound();

  const lessonId = getLessonId(moduleSlug, chapterSlug, lessonSlug);

  return (
    <article>
      <Breadcrumbs items={getLessonBreadcrumbs(location)} />

      <PageHeader
        eyebrow={location.module.title}
        title={document.title}
        description={document.subtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={document.status} />
            <LessonCompleteButton lessonId={lessonId} />
          </div>
        }
      />

      {document.prerequisites.length > 0 && (
        <section className="mb-6 rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold">আগে যা শিখে এসেছেন</h2>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
            {document.prerequisites.map((item, index) => (
              <li key={index} className="rounded-md bg-surface-elevated px-2.5 py-1">
                ✅ {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <BlockRenderer blocks={document.intro} quizKeyPrefix={`${lessonId}::intro`} />

      {document.sections.map((section) => (
        <section key={section.id} className="mt-8">
          <h2 className="mb-4 border-b border-border pb-2 text-2xl font-bold">
            {section.title}
          </h2>
          <BlockRenderer blocks={section.blocks} quizKeyPrefix={`${lessonId}::section::${section.id}`} />
        </section>
      ))}

      <SummaryCard items={document.summary} />

      {document.tasks.length > 0 && (
        <Exercise title="তোমার জন্য Task 📋" checklist={document.tasks} />
      )}

      {document.quiz.map((question, index) => (
        <Quiz
          key={index}
          question={question.question}
          options={question.options}
          correctIndex={question.correctIndex}
          explanation={question.explanation}
          quizKey={`${lessonId}::q::${index}`}
        />
      ))}

      <LessonNotes lessonId={lessonId} lessonTitle={document.title} />

      <LessonNav previous={location.previous} next={location.next} />
    </article>
  );
}
