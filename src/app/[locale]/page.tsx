import { notFound } from "next/navigation";
import { getSiteUrl } from "@/core/config/site";
import {
  getExperience,
  getMetrics,
  getProfile,
  getUiDictionary,
} from "@/core/content/loaders";
import { getProjects } from "@/core/content/projects";
import { isLocale } from "@/core/i18n/locales";
import { buildPersonJsonLd, serializeJsonLd } from "@/core/seo/metadata";
import { Contact } from "@/features/contact/contact";
import { Experience } from "@/features/experience/experience";
import { Hero } from "@/features/hero/hero";
import { About } from "@/features/profile/about";
import { Education } from "@/features/profile/education";
import { Highlights } from "@/features/profile/highlights";
import { FeaturedProjects } from "@/features/projects/featured-projects";
import { Skills } from "@/features/skills/skills";
import { Container } from "@/shared/layout/container";
import { Reveal } from "@/shared/motion/reveal";

interface LocaleHomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function LocaleHomePage({ params }: LocaleHomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const [profile, experience, projects, metrics, ui] = await Promise.all([
    getProfile(),
    getExperience(),
    getProjects(locale),
    getMetrics(locale),
    getUiDictionary(locale),
  ]);

  const personJsonLd = serializeJsonLd(
    buildPersonJsonLd(profile, getSiteUrl(), locale),
  );

  return (
    <Container className="space-y-20 py-14 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: personJsonLd }}
      />
      <Hero locale={locale} profile={profile} ui={ui} />

      <Reveal>
        <Highlights locale={locale} metrics={metrics} ariaLabel={ui.projects} />
      </Reveal>

      <Reveal>
        <About locale={locale} profile={profile} ui={ui} />
      </Reveal>

      <Reveal>
        <Experience
          locale={locale}
          experience={experience}
          projects={projects}
          ui={ui}
        />
      </Reveal>

      <Reveal>
        <FeaturedProjects locale={locale} projects={projects} ui={ui} />
      </Reveal>

      <Reveal>
        <Skills locale={locale} projects={projects} ui={ui} />
      </Reveal>

      <Reveal>
        <Education locale={locale} profile={profile} ui={ui} />
      </Reveal>

      <Reveal>
        <Contact profile={profile} ui={ui} />
      </Reveal>
    </Container>
  );
}
