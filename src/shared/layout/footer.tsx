import type { Profile } from "@/core/content/schemas";
import { sanitizeExternalUrl } from "@/core/i18n/paths";
import { Container } from "@/shared/layout/container";
import { ActionLink } from "@/shared/ui/action-link";

interface FooterProps {
  profile: Profile;
  ui: Record<string, string>;
}

/**
 * Compact editorial footer with verified contact and profile links.
 */
export function Footer({ profile, ui }: FooterProps) {
  const brandPrefix = profile.brand.endsWith(".")
    ? profile.brand.slice(0, -1)
    : profile.brand;
  const githubUrl = sanitizeExternalUrl(profile.github);
  const linkedinUrl = sanitizeExternalUrl(profile.linkedin);
  const mailtoUrl = sanitizeExternalUrl(`mailto:${profile.email}`);

  return (
    <footer className="border-t border-border py-10 text-sm text-muted-foreground">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-semibold tracking-tight text-foreground">
            <span>{brandPrefix}</span>
            {profile.brand.endsWith(".") ? (
              <span className="text-accent" aria-hidden="true">
                .
              </span>
            ) : null}
          </p>
          <p>{ui.footerNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {mailtoUrl ? (
            <ActionLink href={mailtoUrl} variant="subtle" external>
              {profile.email}
            </ActionLink>
          ) : null}
          {githubUrl ? (
            <ActionLink
              href={githubUrl}
              variant="subtle"
              target="_blank"
              external
            >
              GitHub
            </ActionLink>
          ) : null}
          {linkedinUrl ? (
            <ActionLink
              href={linkedinUrl}
              variant="subtle"
              target="_blank"
              external
            >
              LinkedIn
            </ActionLink>
          ) : null}
        </div>
      </Container>
    </footer>
  );
}
