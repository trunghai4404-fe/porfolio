import type { MetadataRoute } from "next";
import { getSiteUrl, isIndexingAllowed } from "@/core/config/site";
import { getPublishedProjectSlugs } from "@/core/content/projects";
import { LOCALES } from "@/core/i18n/locales";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexingAllowed()) {
    return [];
  }

  const siteUrl = getSiteUrl();
  const slugs = await getPublishedProjectSlugs();

  const staticSubpaths = ["", "/projects", "/resume", ...slugs.map((s) => `/projects/${s}`)];

  return LOCALES.flatMap((locale) =>
    staticSubpaths.map((subpath) => ({
      url: `${siteUrl}/${locale}${subpath}`,
      alternates: {
        languages: {
          en: `${siteUrl}/en${subpath}`,
          vi: `${siteUrl}/vi${subpath}`,
          "x-default": `${siteUrl}/en${subpath}`,
        },
      },
    })),
  );
}
