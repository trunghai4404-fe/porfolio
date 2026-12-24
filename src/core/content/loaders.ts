import "server-only";

import path from "node:path";
import { assertLocale, getLocalizedText, type Locale } from "@/core/i18n/locales";
import { readTextFileSafe } from "./fs";
import {
  experienceSchema,
  metricsSchema,
  profileSchema,
  projectsSchema,
  uiDictionarySchema,
  type ExperienceItem,
  type LocalizedMetric,
  type Profile,
} from "./schemas";

const DEFAULT_CONTENT_DIR = path.resolve(process.cwd(), "content");

async function loadJsonWithSchema<T>(
  contentDir: string,
  fileName: string,
  parse: (data: unknown) => T,
): Promise<T> {
  const raw = await readTextFileSafe(contentDir, fileName);
  const json: unknown = JSON.parse(raw);
  return parse(json);
}

export async function getProfile(
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<Profile> {
  return loadJsonWithSchema(contentDir, "profile.json", (data) =>
    profileSchema.parse(data),
  );
}

export async function getExperience(
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<ExperienceItem[]> {
  return loadJsonWithSchema(contentDir, "experience.json", (data) =>
    experienceSchema.parse(data),
  );
}

export async function getMetrics(
  locale: Locale,
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<LocalizedMetric[]> {
  const validLocale = assertLocale(locale);
  const [projects, metrics] = await Promise.all([
    loadJsonWithSchema(contentDir, "projects.json", (data) =>
      projectsSchema.parse(data),
    ),
    loadJsonWithSchema(contentDir, "metrics.json", (data) =>
      metricsSchema.parse(data),
    ),
  ]);

  const publishedSlugs = new Set(
    projects.filter((project) => project.published).map((project) => project.slug),
  );

  return metrics
    .filter((metric) => publishedSlugs.has(metric.slug))
    .map((metric) => ({
      value: metric.value,
      label: getLocalizedText(metric.label, validLocale),
      source: metric.source,
      slug: metric.slug,
    }));
}

export async function getUiDictionary(
  locale: Locale,
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<Record<string, string>> {
  const validLocale = assertLocale(locale);
  const dict = await loadJsonWithSchema(contentDir, "ui.json", (data) =>
    uiDictionarySchema.parse(data),
  );

  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(dict)) {
    result[key] = getLocalizedText(value, validLocale);
  }
  return result;
}
