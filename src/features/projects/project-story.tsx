import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ProjectDetail, ProjectListItem } from "@/core/content/schemas";
import { formatDateRange } from "@/core/i18n/dates";
import type { Locale } from "@/core/i18n/locales";
import {
  getProjectPath,
  getProjectsPath,
  sanitizeExternalUrl,
} from "@/core/i18n/paths";
import { Container } from "@/shared/layout/container";
import { ActionLink } from "@/shared/ui/action-link";
import { SectionHeading } from "@/shared/ui/section-heading";
import { SystemDiagram } from "./system-diagram";

interface ProjectStoryProps {
  locale: Locale;
  project: ProjectDetail;
  content: ReactNode;
  nextProject: ProjectListItem | null;
  ui: Record<string, string>;
}

/**
 * Case study detail view with single H1, metadata, architecture diagram, 68ch MDX body, and next case study.
 */
export function ProjectStory({
  locale,
  project,
  content,
  nextProject,
  ui,
}: ProjectStoryProps) {
  const demoUrl = sanitizeExternalUrl(project.demo);
  const repoUrl = sanitizeExternalUrl(project.repository);

  return (
    <Container as="article" className="space-y-12 py-14 sm:py-20">
      <header className="space-y-6">
        <ActionLink href={getProjectsPath(locale)} variant="subtle">
          ← {ui.back}
        </ActionLink>

        <SectionHeading
          as="h1"
          eyebrow={
            project.kind === "project" ? ui.projectKind : ui.workKind
          }
          title={project.title}
          description={project.summary}
        />

        <dl className="grid gap-4 border-y border-border py-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-mono text-xs text-muted-foreground uppercase">
              {ui.roleLabel}
            </dt>
            <dd className="mt-1 font-medium text-foreground">{project.role}</dd>
          </div>

          {project.start && project.end ? (
            <div>
              <dt className="font-mono text-xs text-muted-foreground uppercase">
                {ui.periodLabel}
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {formatDateRange(project.start, project.end, locale)}
              </dd>
            </div>
          ) : null}

          <div>
            <dt className="font-mono text-xs text-muted-foreground uppercase">
              {ui.stackLabel}
            </dt>
            <dd className="mt-1 text-foreground">{project.tech.join(", ")}</dd>
          </div>
        </dl>

        {demoUrl || repoUrl ? (
          <div className="flex flex-wrap gap-4">
            {demoUrl ? (
              <ActionLink href={demoUrl} target="_blank" external>
                Demo
              </ActionLink>
            ) : null}
            {repoUrl ? (
              <ActionLink href={repoUrl} target="_blank" external>
                GitHub
              </ActionLink>
            ) : null}
          </div>
        ) : null}
      </header>

      <SystemDiagram
        slug={project.slug}
        locale={locale}
        illustrationLabel={ui.illustration}
      />

      <div className="mx-auto max-w-[68ch]">{content}</div>

      {nextProject ? (
        <nav
          aria-label={ui.nextProject}
          className="border-t border-border pt-8"
        >
          <p className="font-mono text-xs text-muted-foreground uppercase">
            {ui.nextProject}
          </p>
          <Link
            href={getProjectPath(locale, nextProject.slug)}
            className="group mt-2 inline-flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <span>{nextProject.title}</span>
            <ArrowRight
              className="size-5 transition-transform duration-[var(--motion-fast)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </nav>
      ) : null}
    </Container>
  );
}
