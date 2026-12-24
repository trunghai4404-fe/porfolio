import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ProjectListItem } from "@/core/content/schemas";
import type { Locale } from "@/core/i18n/locales";
import { getProjectPath, getProjectsPath } from "@/core/i18n/paths";
import { ActionLink } from "@/shared/ui/action-link";
import { SectionHeading } from "@/shared/ui/section-heading";
import { SystemDiagram } from "./system-diagram";

interface FeaturedProjectsProps {
  locale: Locale;
  projects: ProjectListItem[];
  ui: Record<string, string>;
}

/**
 * Homepage featured work section prioritizing Smart EV with architecture diagram.
 */
export function FeaturedProjects({
  locale,
  projects,
  ui,
}: FeaturedProjectsProps) {
  if (projects.length === 0) {
    return null;
  }

  const [leadProject, ...otherProjects] = projects;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="space-y-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          id="projects-heading"
          eyebrow={ui.projects}
          title={leadProject.title}
          description={leadProject.summary}
        />
        <ActionLink href={getProjectsPath(locale)} variant="subtle">
          {ui.allProjects}
        </ActionLink>
      </div>

      <article className="space-y-6 rounded-preview border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs text-muted-foreground uppercase">
            {leadProject.kind === "project" ? ui.projectKind : ui.workKind} ·{" "}
            {leadProject.role}
          </p>
          <ActionLink
            href={getProjectPath(locale, leadProject.slug)}
            variant="inline"
          >
            {ui.open}: {leadProject.title}
          </ActionLink>
        </div>

        <SystemDiagram
          slug={leadProject.slug}
          locale={locale}
          illustrationLabel={ui.illustration}
        />

        <ul className="flex flex-wrap gap-2">
          {leadProject.tech.map((tech) => (
            <li
              key={tech}
              className="rounded-control border border-border bg-surface px-2.5 py-1 font-mono text-xs text-foreground"
            >
              {tech}
            </li>
          ))}
        </ul>
      </article>

      {otherProjects.length > 0 ? (
        <ul className="divide-y divide-border border-y border-border">
          {otherProjects.map((project) => (
            <li key={project.slug}>
              <Link
                href={getProjectPath(locale, project.slug)}
                className="group flex flex-col justify-between gap-3 py-5 transition-colors hover:bg-surface/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:flex-row sm:items-center sm:px-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground uppercase">
                    <span>
                      {project.kind === "project" ? ui.projectKind : ui.workKind}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.role}</span>
                  </div>
                  <h3 className="text-lg font-medium text-foreground">
                    {project.title}
                  </h3>
                  <p className="max-w-[68ch] text-sm text-muted-foreground">
                    {project.summary}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-accent">
                  <span>{ui.open}</span>
                  <ArrowUpRight
                    className="motion-arrow size-4"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
