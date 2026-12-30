import Link from "next/link";
import { ContentCard } from "@/components/cards/content-card";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { getCurriculum, getModules, getProjects, getTotalLessonCount } from "@/lib/content";

export default function Home() {
  const curriculum = getCurriculum();
  const modules = getModules();
  const projects = getProjects();
  const totalLessons = getTotalLessonCount();

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-accent/15 bg-gradient-to-br from-accent-soft/70 via-surface-elevated to-warning-soft/40 p-7 shadow-[var(--shadow-sm)] sm:p-10">
        <p className="inline-flex rounded-full bg-surface-elevated/80 px-3 py-1 text-sm font-semibold text-accent shadow-[var(--shadow-sm)]">ইন্টারঅ্যাক্টিভ শিক্ষা প্ল্যাটফর্ম</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {curriculum.title}
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          {curriculum.tagline} — উদাহরণ, অনুশীলন ও প্রজেক্টের মাধ্যমে ধাপে ধাপে শিখুন।
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/curriculum"
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:opacity-95"
          >
            পাঠক্রম দেখুন
          </Link>
          <Link
            href="/learn"
            className="rounded-lg border border-border bg-surface-elevated px-5 py-2.5 text-sm font-semibold shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent-soft/40"
          >
            মডিউল শুরু করুন
          </Link>
        </div>
      </section>

      <ProgressSummary />

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">শেখার পথ</h2>
          <span className="text-sm text-muted-foreground">
            {modules.length} মডিউল · {totalLessons} পাঠ · {projects.length} প্রজেক্ট
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {modules.map((module) => (
            <ContentCard
              key={module.slug}
              href={`/learn/${module.slug}`}
              eyebrow={`মডিউল ${module.order}`}
              title={module.titleEn ? `${module.title} (${module.titleEn})` : module.title}
              description={module.description}
              meta={`${module.chapters.length} অধ্যায় · ${module.chapters.reduce((sum, c) => sum + c.lessons.length, 0)} পাঠ`}
            />
          ))}
        </div>
      </section>

      <PageHeader eyebrow="প্রজেক্ট" title="হাতে-কলমে শেষ করে ফেলুন" />
      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((project) => (
          <ContentCard
            key={project.slug}
            href={`/projects/${project.slug}`}
            eyebrow={project.level}
            title={project.title}
            description={project.description}
            status={project.status}
          />
        ))}
      </div>
    </div>
  );
}
