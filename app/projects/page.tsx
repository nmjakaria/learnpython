import type { Metadata } from "next";
import { ContentCard } from "@/components/cards/content-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "প্রজেক্ট",
};

export default function ProjectsPage() {
  const projects = getProjects();

  return (
    <div>
      <Breadcrumbs items={[{ label: "হোম", href: "/" }, { label: "প্রজেক্ট" }]} />
      <PageHeader
        eyebrow="হাতে-কলমে"
        title="প্রজেক্টসমূহ"
        description="শিখা ধারণাগুলো একসাথে প্রয়োগ করে বাস্তব প্রজেক্ট তৈরি করুন।"
      />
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
