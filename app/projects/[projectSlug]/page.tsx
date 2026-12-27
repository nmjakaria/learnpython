import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/content/code-block";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import { getProject, getProjectParams } from "@/lib/content";

type Props = { params: Promise<{ projectSlug: string }> };

export function generateStaticParams() {
  return getProjectParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectSlug } = await params;
  const project = getProject(projectSlug);
  return { title: project?.title ?? "প্রজেক্ট" };
}

export default async function ProjectPage({ params }: Props) {
  const { projectSlug } = await params;
  const project = getProject(projectSlug);
  if (!project) notFound();

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "হোম", href: "/" },
          { label: "প্রজেক্ট", href: "/projects" },
          { label: project.title },
        ]}
      />
      <PageHeader
        eyebrow="প্রজেক্ট গাইড"
        title={project.title}
        description={project.summary}
        actions={<StatusBadge status={project.status} />}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface-elevated p-5">
          <h2 className="font-semibold">লক্ষ্য</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {project.objectives.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-border bg-surface-elevated p-5">
          <h2 className="font-semibold">পূর্বশর্ত</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {project.prerequisites.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <h2 className="mt-10 mb-4 text-xl font-bold">মাইলস্টোন</h2>
      <ol className="space-y-6">
        {project.milestones.map((milestone, index) => (
          <li
            key={milestone.id}
            className="rounded-xl border border-border bg-surface-elevated p-6"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                {index + 1}
              </span>
              <h3 className="text-lg font-semibold">{milestone.title}</h3>
            </div>
            {milestone.description && (
              <p className="mt-3 text-sm text-muted-foreground">
                {milestone.description}
              </p>
            )}
            <ul className="mt-3 list-disc space-y-1 pl-6 text-sm">
              {milestone.checklist.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
            {milestone.starterCode && (
              <CodeBlock
                code={milestone.starterCode}
                filename={`${milestone.id}.py`}
                editable
              />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
