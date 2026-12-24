import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProfile, getUiDictionary } from "@/core/content/loaders";
import { getProjects } from "@/core/content/projects";
import { isLocale, LOCALES } from "@/core/i18n/locales";
import { getProjectsPath } from "@/core/i18n/paths";
import { buildPageMetadata } from "@/core/seo/metadata";
import { ProjectList } from "@/features/projects/project-list";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface ProjectsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: ProjectsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const [profile, ui] = await Promise.all([
    getProfile(),
    getUiDictionary(locale),
  ]);

  return buildPageMetadata({
    locale,
    pathname: getProjectsPath(locale),
    title: `${ui.projects} — ${profile.name}`,
    description: profile.hero[locale],
  });
}

export default async function ProjectsPage({ params }: ProjectsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const [projects, ui] = await Promise.all([
    getProjects(locale),
    getUiDictionary(locale),
  ]);

  return <ProjectList locale={locale} projects={projects} ui={ui} />;
}
