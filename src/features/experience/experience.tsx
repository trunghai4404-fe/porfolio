import type { ExperienceItem, ProjectListItem } from "@/core/content/schemas";
import { formatDateRange } from "@/core/i18n/dates";
import type { Locale } from "@/core/i18n/locales";
import { SectionHeading } from "@/shared/ui/section-heading";
import { ExperienceAccordion } from "./experience-accordion";

interface ExperienceProps {
  locale: Locale;
  experience: ExperienceItem[];
  projects: ProjectListItem[];
  ui: Record<string, string>;
}

/**
 * Two-column Work Experience section with sticky company summary and ordered work accordion.
 */
export function Experience({
  locale,
  experience,
  projects,
  ui,
}: ExperienceProps) {
  const entry = experience[0];
  if (!entry) {
    return null;
  }

  const projectMap = new Map(projects.map((p) => [p.slug, p]));
  const workProjects = entry.projects
    .map((slug) => projectMap.get(slug))
    .filter((item): item is ProjectListItem => item !== undefined);

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="grid gap-10 lg:grid-cols-12 lg:gap-12"
    >
      <div className="space-y-4 lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:col-span-4 lg:self-start">
        <SectionHeading
          id="experience-heading"
          eyebrow={ui.experience}
          title={entry.company}
        />
        <div className="space-y-1 text-sm">
          <p className="font-medium text-foreground">{entry.role}</p>
          <p className="font-mono text-xs text-muted-foreground">
            {formatDateRange(entry.start, entry.end, locale)}
          </p>
        </div>
      </div>

      <div className="lg:col-span-8">
        <ExperienceAccordion
          locale={locale}
          projects={workProjects}
          openLabel={ui.open ?? "Read case study"}
        />
      </div>
    </section>
  );
}
