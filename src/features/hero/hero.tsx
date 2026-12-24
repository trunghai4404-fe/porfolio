import type { Profile } from "@/core/content/schemas";
import { getLocalizedText, type Locale } from "@/core/i18n/locales";
import { getResumePath, getSectionPath } from "@/core/i18n/paths";
import { Reveal } from "@/shared/motion/reveal";
import { ActionLink } from "@/shared/ui/action-link";
import { Button } from "@/shared/ui/button";
import { CubeGate } from "./cube-gate";
import { ArchitectureCubePoster } from "./poster";

interface HeroProps {
  locale: Locale;
  profile: Profile;
  ui: Record<string, string>;
}

/**
 * Editorial 7/5 Hero section with server-rendered H1, CTAs, and gated 3D cube.
 */
export function Hero({ locale, profile, ui }: HeroProps) {
  const poster = (
    <ArchitectureCubePoster
      alt={ui.heroCubeAlt}
      className="h-full w-full"
    />
  );

  return (
    <section aria-labelledby="hero-title">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase sm:text-sm">
            {getLocalizedText(profile.location, locale)}
          </p>

          <div className="space-y-2">
            <h1
              id="hero-title"
              className="heading-display break-words text-[clamp(2.5rem,6.5vw,5.5rem)] font-semibold tracking-tight text-foreground leading-[1.08]"
            >
              {profile.name}
            </h1>
            <p className="text-xl font-medium text-muted-foreground sm:text-2xl">
              {profile.role}
            </p>
          </div>

          <p className="max-w-[68ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            {getLocalizedText(profile.hero, locale)}
          </p>

          <Reveal y={8} duration={0.3}>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button asChild variant="primary">
                <a href={getSectionPath(locale, "projects")}>{ui.work}</a>
              </Button>
              <ActionLink href={getResumePath(locale)} variant="subtle">
                {ui.view}
              </ActionLink>
            </div>
          </Reveal>
        </div>

        <div className="flex justify-start lg:col-span-5 lg:justify-end">
          <CubeGate
            poster={poster}
            enable3dLabel={ui.enable3d}
            disable3dLabel={ui.disable3d}
            dragHintLabel={ui.dragToRotate}
          />
        </div>
      </div>
    </section>
  );
}
