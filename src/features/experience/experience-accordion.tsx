"use client";

import type { ProjectListItem } from "@/core/content/schemas";
import type { Locale } from "@/core/i18n/locales";
import { getProjectPath } from "@/core/i18n/paths";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import { ActionLink } from "@/shared/ui/action-link";

interface ExperienceAccordionProps {
  locale: Locale;
  projects: ProjectListItem[];
  openLabel: string;
}

/**
 * Keyboard-accessible work project accordion; titles and summaries render in initial HTML.
 */
export function ExperienceAccordion({
  locale,
  projects,
  openLabel,
}: ExperienceAccordionProps) {
  const defaultValue = projects[0]?.slug;

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultValue}
      className="border-t border-border"
    >
      {projects.map((project) => (
        <AccordionItem key={project.slug} value={project.slug}>
          <AccordionTrigger>
            <div className="space-y-1.5">
              <h3 className="text-lg font-medium text-foreground">
                {project.title}
              </h3>
              <p className="max-w-[68ch] text-sm font-normal text-muted-foreground">
                {project.summary}
              </p>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-1">
              <p className="font-mono text-xs text-muted-foreground uppercase">
                {project.role}
              </p>
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-control border border-border bg-surface px-2.5 py-1 font-mono text-xs text-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
              <div className="pt-1">
                <ActionLink
                  href={getProjectPath(locale, project.slug)}
                  variant="inline"
                >
                  {openLabel}: {project.title}
                </ActionLink>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
