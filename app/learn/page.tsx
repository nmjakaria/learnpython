import type { Metadata } from "next";
import { ContentCard } from "@/components/cards/content-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { getModules } from "@/lib/content";

export const metadata: Metadata = {
  title: "মডিউলসমূহ",
};

export default function ModulesPage() {
  const modules = getModules();

  return (
    <div>
      <Breadcrumbs items={[{ label: "হোম", href: "/" }, { label: "মডিউলসমূহ" }]} />
      <PageHeader
        eyebrow="সম্পূর্ণ পাঠক্রম"
        title="মডিউলসমূহ"
        description="প্রতিটি মডিউল একাধিক অধ্যায় ও পাঠে বিভক্ত। ধারাবাহিকভাবে এগিয়ে চলুন।"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {modules.map((module) => (
          <ContentCard
            key={module.slug}
            href={`/learn/${module.slug}`}
            eyebrow={`মডিউল ${module.order}`}
            title={module.title}
            description={module.description}
            meta={`${module.chapters.length} অধ্যায় · ${module.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0)} পাঠ`}
          />
        ))}
      </div>
    </div>
  );
}
