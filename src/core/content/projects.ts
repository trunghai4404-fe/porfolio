import "server-only";

import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import { assertLocale, getLocalizedText, type Locale } from "@/core/i18n/locales";
import { isValidSlug } from "@/core/i18n/paths";
import { readTextFileSafe } from "./fs";
import {
  projectsSchema,
  type ProjectDetail,
  type ProjectListItem,
  type ProjectRecord,
} from "./schemas";

const DEFAULT_CONTENT_DIR = path.resolve(process.cwd(), "content");

async function loadRawProjects(
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<ProjectRecord[]> {
  const raw = await readTextFileSafe(contentDir, "projects.json");
  const json: unknown = JSON.parse(raw);
  return projectsSchema.parse(json);
}

function toListItem(record: ProjectRecord, locale: Locale): ProjectListItem {
  return {
    slug: record.slug,
    title: record.title,
    kind: record.kind,
    role: record.role,
    tech: record.tech,
    summary: getLocalizedText(record.summary, locale),
    featured: record.featured,
    order: record.order,
    cover: record.cover,
    demo: record.demo,
    repository: record.repository,
    start: record.start,
    end: record.end,
  };
}

/**
 * Returns published projects sorted by order, with localized summaries and no MDX body.
 */
export async function getProjects(
  locale: Locale,
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<ProjectListItem[]> {
  const validLocale = assertLocale(locale);
  const records = await loadRawProjects(contentDir);

  return records
    .filter((record) => record.published)
    .sort((a, b) => a.order - b.order)
    .map((record) => toListItem(record, validLocale));
}

/**
 * Returns validated slugs of all published projects for static route generation.
 */
export async function getPublishedProjectSlugs(
  contentDir: string = DEFAULT_CONTENT_DIR,
): Promise<string[]> {
  const records = await loadRawProjects(contentDir);
  return records.filter((record) => record.published).map((record) => record.slug);
}

export type MdxComponentsMap = Parameters<typeof compileMDX>[0]["components"];

export interface GetCaseOptions {
  contentDir?: string;
  components?: MdxComponentsMap;
}

export interface CompiledCaseResult {
  project: ProjectDetail;
  content: Awaited<ReturnType<typeof compileMDX>>["content"];
  rawSource: string;
}

/**
 * Loads and compiles a published project's MDX case study on the server.
 * Returns null when slug is invalid, missing, or unpublished (draft).
 */
export async function getCase(
  locale: Locale,
  slug: string,
  optionsOrDir: string | GetCaseOptions = DEFAULT_CONTENT_DIR,
): Promise<CompiledCaseResult | null> {
  const validLocale = assertLocale(locale);
  if (!isValidSlug(slug)) {
    return null;
  }

  const contentDir =
    typeof optionsOrDir === "string"
      ? optionsOrDir
      : (optionsOrDir.contentDir ?? DEFAULT_CONTENT_DIR);
  const components =
    typeof optionsOrDir === "string" ? undefined : optionsOrDir.components;

  const records = await loadRawProjects(contentDir);
  const match = records.find(
    (record) => record.published && record.slug === slug,
  );
  if (!match) {
    return null;
  }

  const relativePath = path.join("cases", `${match.slug}.${validLocale}.mdx`);
  const source = await readTextFileSafe(contentDir, relativePath);

  try {
    const { content } = await compileMDX({
      source,
      components,
      options: {
        parseFrontmatter: false,
      },
    });

    return {
      project: {
        ...toListItem(match, validLocale),
        locale: validLocale,
      },
      content,
      rawSource: source,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to compile MDX for slug="${match.slug}" locale="${validLocale}": ${message}`,
    );
  }
}
