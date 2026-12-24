import type { Profile } from "@/core/content/schemas";
import { getLocalizedText, type Locale } from "@/core/i18n/locales";
import { SectionHeading } from "@/shared/ui/section-heading";

interface EducationProps {
  locale: Locale;
  profile: Profile;
  ui: Record<string, string>;
}

/**
 * Education timeline and verified awards/certificates section.
 */
export function Education({ locale, profile, ui }: EducationProps) {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="grid gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className="space-y-4 lg:col-span-7">
        <SectionHeading
          id="education-heading"
          eyebrow={ui.education}
          title={profile.education.school}
          description={`${getLocalizedText(profile.education.field, locale)} · ${profile.education.period}`}
        />
        <p className="font-mono text-sm font-semibold text-foreground">
          GPA {profile.education.gpa}
        </p>
      </div>

      {profile.awards.length > 0 ? (
        <div className="space-y-4 rounded-preview border border-border bg-surface p-6 lg:col-span-5">
          <h3 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {ui.awardsLabel}
          </h3>
          <ul className="space-y-3 border-l border-border pl-4 text-sm text-foreground">
            {profile.awards.map((award) => {
              const label = getLocalizedText(award, locale);
              return <li key={label}>{label}</li>;
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
