import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProfile, getUiDictionary } from "@/core/content/loaders";
import { getResumeFiles } from "@/core/content/resumes";
import { isLocale, LOCALES } from "@/core/i18n/locales";
import { getResumePath } from "@/core/i18n/paths";
import { buildPageMetadata } from "@/core/seo/metadata";
import { ResumeCards } from "@/features/resume/resume-cards";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface ResumePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: ResumePageProps): Promise<Metadata> {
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
    pathname: getResumePath(locale),
    title: `${ui.resume} — ${profile.name}`,
    description: ui.resumeSubtitle,
  });
}

export default async function ResumePage({ params }: ResumePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const [profile, ui] = await Promise.all([
    getProfile(),
    getUiDictionary(locale),
  ]);
  const files = await getResumeFiles(profile.resumes);

  return <ResumeCards locale={locale} files={files} ui={ui} />;
}
