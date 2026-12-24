import Link from "next/link";
import type { ProjectListItem } from "@/core/content/schemas";
import type { Locale } from "@/core/i18n/locales";
import { getProjectPath } from "@/core/i18n/paths";
import { SectionHeading } from "@/shared/ui/section-heading";

interface SkillsProps {
  locale: Locale;
  projects: ProjectListItem[];
  ui: Record<string, string>;
}

const FRONTEND_TECH = new Set([
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "Radix UI",
  "TanStack Query",
  "React Hook Form",
  "Zod",
  "Redux Toolkit",
  "Ant Design",
  "HTML5",
  "SCSS",
  "JavaScript",
  "GSAP",
]);

const BACKEND_TECH = new Set([
  "ASP.NET Core",
  "PostgreSQL",
  "MQTT",
  "SignalR",
]);

interface SkillLink {
  tech: string;
  projectTitle: string;
  href: string;
}

function groupProjectTech(
  locale: Locale,
  projects: ProjectListItem[],
  ui: Record<string, string>,
): Array<{ title: string; items: SkillLink[] }> {
  const seen = new Set<string>();
  const frontend: SkillLink[] = [];
  const backend: SkillLink[] = [];
  const platform: SkillLink[] = [];

  for (const project of projects) {
    const href = getProjectPath(locale, project.slug);
    for (const tech of project.tech) {
      if (seen.has(tech)) continue;
      seen.add(tech);

      const item: SkillLink = {
        tech,
        projectTitle: project.title,
        href,
      };

      if (FRONTEND_TECH.has(tech)) {
        frontend.push(item);
      } else if (BACKEND_TECH.has(tech)) {
        backend.push(item);
      } else {
        platform.push(item);
      }
    }
  }

  return [
    { title: ui.skillsFrontend, items: frontend },
    { title: ui.skillsBackend, items: backend },
    { title: ui.skillsPlatform, items: platform },
  ].filter((group) => group.items.length > 0);
}

/**
 * Grouped technology matrix linking each real skill to a published case study that uses it.
 */
export function Skills({ locale, projects, ui }: SkillsProps) {
  const groups = groupProjectTech(locale, projects, ui);

  return (
    <section id="skills" aria-labelledby="skills-heading" className="space-y-8">
      <SectionHeading
        id="skills-heading"
        eyebrow={ui.skills}
        title={ui.skills}
      />

      <div className="grid gap-6 md:grid-cols-3">
        {groups.map((group) => (
          <div
            key={group.title}
            className="space-y-4 rounded-preview border border-border bg-surface p-6"
          >
            <h3 className="font-mono text-xs font-semibold tracking-wider text-foreground uppercase">
              {group.title}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item.tech}>
                  <Link
                    href={item.href}
                    aria-label={`${item.tech} — ${item.projectTitle}`}
                    className="inline-flex min-h-9 items-center rounded-control border border-control bg-card px-3 py-1 font-mono text-xs text-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    {item.tech}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
