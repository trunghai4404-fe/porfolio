import type { Profile } from "@/core/content/schemas";
import { getLocalizedText, type Locale } from "@/core/i18n/locales";
import { SectionHeading } from "@/shared/ui/section-heading";

interface AboutProps {
  locale: Locale;
  profile: Profile;
  ui: Record<string, string>;
}

/**
 * Typographic About section with editorial copy and monogram metadata aside (no stock avatar).
 */
export function About({ locale, profile, ui }: AboutProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="grid gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className="space-y-4 lg:col-span-7">
        <SectionHeading
          id="about-heading"
          eyebrow={ui.about}
          title={profile.role}
          description={getLocalizedText(profile.about, locale)}
        />
      </div>

      <aside className="flex flex-col justify-between gap-4 rounded-preview border border-border bg-surface p-6 lg:col-span-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-control border border-control bg-card font-mono text-sm font-semibold text-accent">
            {profile.monogram}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-foreground">{profile.name}</p>
            <p className="text-xs text-muted-foreground">
              {getLocalizedText(profile.location, locale)}
            </p>
          </div>
        </div>

        <dl className="grid gap-3 border-t border-border pt-4 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <dt className="font-mono text-xs text-muted-foreground uppercase">
              {ui.education}
            </dt>
            <dd className="text-right text-foreground">
              {profile.education.school} ({profile.education.period})
            </dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
