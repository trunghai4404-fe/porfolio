import type { Profile } from "@/core/content/schemas";
import { sanitizeExternalUrl } from "@/core/i18n/paths";
import { ActionLink } from "@/shared/ui/action-link";
import { SectionHeading } from "@/shared/ui/section-heading";
import { CopyEmailButton } from "./copy-email";

interface ContactProps {
  profile: Profile;
  ui: Record<string, string>;
}

/**
 * Typographic Contact section with mailto, clipboard copy, and verified social profiles.
 */
export function Contact({ profile, ui }: ContactProps) {
  const mailtoUrl = sanitizeExternalUrl(`mailto:${profile.email}`);
  const githubUrl = sanitizeExternalUrl(profile.github);
  const linkedinUrl = sanitizeExternalUrl(profile.linkedin);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="space-y-6 border-t border-border pt-12"
    >
      <SectionHeading
        id="contact-heading"
        eyebrow={ui.contact}
        title={ui.contact}
        description={ui.contactSubtitle}
      />

      {mailtoUrl ? (
        <p className="text-2xl font-semibold tracking-tight break-all sm:text-3xl sm:break-words">
          <ActionLink href={mailtoUrl} variant="inline" external>
            {profile.email}
          </ActionLink>
        </p>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-6">
        <CopyEmailButton
          email={profile.email}
          copyLabel={ui.copy}
          copiedLabel={ui.copied}
          fallbackLabel={ui.fallback}
        />

        <div className="flex flex-wrap items-center gap-5">
          {githubUrl ? (
            <ActionLink
              href={githubUrl}
              variant="subtle"
              target="_blank"
              external
            >
              GitHub ({ui.openInNewTab})
            </ActionLink>
          ) : null}
          {linkedinUrl ? (
            <ActionLink
              href={linkedinUrl}
              variant="subtle"
              target="_blank"
              external
            >
              LinkedIn ({ui.openInNewTab})
            </ActionLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
