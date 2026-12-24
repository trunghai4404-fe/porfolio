import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteUrl } from "@/core/config/site";
import { getProfile, getUiDictionary } from "@/core/content/loaders";
import {
  getCase,
  getProjects,
  getPublishedProjectSlugs,
} from "@/core/content/projects";
import { isLocale, LOCALES } from "@/core/i18n/locales";
import { getProjectPath } from "@/core/i18n/paths";
import {
  buildCreativeWorkJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/core/seo/metadata";
import { mdxComponents } from "@/features/projects/mdx-components";
import { ProjectStory } from "@/features/projects/project-story";

export async function generateStaticParams() {
  const slugs = await getPublishedProjectSlugs();
  return LOCALES.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug })),
  );
}

interface ProjectDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const [profile, result] = await Promise.all([
    getProfile(),
    getCase(locale, slug),
  ]);
  if (!result) {
    return {};
  }

  return buildPageMetadata({
    locale,
    pathname: getProjectPath(locale, result.project.slug),
    title: `${result.project.title} — ${profile.name}`,
    description: result.project.summary,
    ogType: "article",
  });
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const [profile, result, publishedProjects, ui] = await Promise.all([
    getProfile(),
    getCase(locale, slug, { components: mdxComponents }),
    getProjects(locale),
    getUiDictionary(locale),
  ]);

  if (!result) {
    notFound();
  }

  const currentIndex = publishedProjects.findIndex(
    (item) => item.slug === result.project.slug,
  );
  const nextProject =
    publishedProjects.length > 1 && currentIndex >= 0
      ? publishedProjects[(currentIndex + 1) % publishedProjects.length]
      : null;

  const creativeWorkJsonLd = serializeJsonLd(
    buildCreativeWorkJsonLd(result.project, profile, getSiteUrl(), locale),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: creativeWorkJsonLd }}
      />
      <ProjectStory
        locale={locale}
        project={result.project}
        content={result.content}
        nextProject={nextProject}
        ui={ui}
      />
    </>
  );
}
