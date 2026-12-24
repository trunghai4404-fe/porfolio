import "server-only";

import type { Metadata } from "next";
import { getSiteUrl, isIndexingAllowed } from "@/core/config/site";
import type { Profile, ProjectDetail } from "@/core/content/schemas";
import { getLocalizedText, type Locale } from "@/core/i18n/locales";
import { sanitizeExternalUrl, switchLocalePath } from "@/core/i18n/paths";

interface BuildPageMetadataInput {
  locale: Locale;
  pathname: string;
  title: string;
  description: string;
  ogType?: "website" | "article";
}

/**
 * Builds canonical, hreflang, OpenGraph, and robots metadata for a localized page.
 */
export function buildPageMetadata({
  locale,
  pathname,
  title,
  description,
  ogType = "website",
}: BuildPageMetadataInput): Metadata {
  const siteUrl = getSiteUrl();
  const indexingAllowed = isIndexingAllowed();

  const enPath = switchLocalePath(pathname, "en");
  const viPath = switchLocalePath(pathname, "vi");
  const canonicalPath = locale === "vi" ? viPath : enPath;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: `${siteUrl}${canonicalPath}`,
      languages: {
        en: `${siteUrl}${enPath}`,
        vi: `${siteUrl}${viPath}`,
        "x-default": `${siteUrl}${enPath}`,
      },
    },
    openGraph: {
      type: ogType,
      locale: locale === "vi" ? "vi_VN" : "en_US",
      alternateLocale: locale === "vi" ? ["en_US"] : ["vi_VN"],
      url: `${siteUrl}${canonicalPath}`,
      title,
      description,
      siteName: "TrungHai.",
    },
    robots: indexingAllowed
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

/**
 * Serializes JSON-LD safely by escaping "<" to prevent script injection.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildPersonJsonLd(
  profile: Profile,
  siteUrl: string,
  locale: Locale,
) {
  const sameAs = [
    sanitizeExternalUrl(profile.github),
    sanitizeExternalUrl(profile.linkedin),
  ].filter((url): url is string => url !== null);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: `${siteUrl}/${locale}`,
    sameAs,
  };
}

export function buildCreativeWorkJsonLd(
  project: ProjectDetail,
  profile: Profile,
  siteUrl: string,
  locale: Locale,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    inLanguage: locale,
    url: `${siteUrl}/${locale}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: profile.name,
    },
    keywords: project.tech.join(", "),
  };
}

export function getHeroTitle(profile: Profile, locale: Locale): string {
  return `${profile.name} — ${profile.role} | ${getLocalizedText(profile.location, locale)}`;
}
