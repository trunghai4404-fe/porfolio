import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ProjectListItem } from "@/core/content/schemas";
import type { Locale } from "@/core/i18n/locales";
import { getHomePath, getProjectPath } from "@/core/i18n/paths";
import { Container } from "@/shared/layout/container";
import { ActionLink } from "@/shared/ui/action-link";
import { SectionHeading } from "@/shared/ui/section-heading";

interface ProjectListProps {
  locale: Locale;
  projects: ProjectListItem[];
  ui: Record<string, string>;
}

/**
 * Full published case studies index page view.
 */
export function ProjectList({ locale, projects, ui }: ProjectListProps) {
  return (
    <Container className="space-y-12 py-14 sm:py-20">
      <div className="space-y-4">
        <ActionLink href={getHomePath(locale)} variant="subtle">
          ← {ui.backHome}
        </ActionLink>
        <SectionHeading
          as="h1"
          eyebrow={ui.projects}
          title={ui.allProjects}
        />
      </div>

      {projects.length === 0 ? (
        <div className="space-y-4 rounded-preview border border-border bg-surface p-8">
          <p className="text-muted-foreground">{ui.noProjects}</p>
          <ActionLink href={getHomePath(locale)} variant="inline">
            {ui.backHome}
          </ActionLink>
        </div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <li
              key={project.slug}
              className="motion-card flex flex-col justify-between gap-5 rounded-preview border border-border bg-surface p-6"
            >
              <div className="space-y-3">
                <p className="font-mono text-xs text-muted-foreground uppercase">
                  {project.kind === "project" ? ui.projectKind : ui.workKind} ·{" "}
                  {project.role}
                </p>
                <h2 className="text-xl font-semibold text-foreground">
                  {project.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.summary}
                </p>
                <ul className="flex flex-wrap gap-1.5 pt-1">
                  {project.tech.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-control border border-border bg-card px-2 py-0.5 font-mono text-xs text-foreground"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border pt-4">
                <Link
                  href={getProjectPath(locale, project.slug)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <span>
                    {ui.open}: {project.title}
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
