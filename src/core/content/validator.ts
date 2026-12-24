import { readFile } from "node:fs/promises";
import path from "node:path";
import type { z } from "zod";
import { LOCALES } from "@/core/i18n/locales";
import {
  experienceSchema,
  metricsSchema,
  profileSchema,
  projectsSchema,
  uiDictionarySchema,
} from "./schemas";

export interface ContentValidationResult {
  ok: boolean;
  errors: string[];
  summary: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    caseFilesChecked: number;
    metricsCount: number;
  };
}

async function readAndParseJson<T>(
  contentDir: string,
  fileName: string,
  schema: z.ZodType<T>,
  errors: string[],
): Promise<T | null> {
  const filePath = path.join(contentDir, fileName);
  let raw: string;

  try {
    raw = await readFile(filePath, "utf8");
  } catch {
    errors.push(`${fileName}: file not found at ${filePath}`);
    return null;
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errors.push(`${fileName}: invalid JSON (${message})`);
    return null;
  }

  const result = schema.safeParse(parsedJson);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const fieldPath = issue.path.length > 0 ? issue.path.join(".") : "<root>";
      errors.push(`${fileName} [${fieldPath}]: ${issue.message}`);
    }
    return null;
  }

  return result.data;
}

/**
 * Validates all content JSON schemas, cross-references, published EN/VI MDX files, and PDF signatures.
 */
export async function validateContentDirectory(
  contentDir: string,
  publicResumesDir: string,
): Promise<ContentValidationResult> {
  const errors: string[] = [];

  const [profile, experience, projects, metrics, ui] = await Promise.all([
    readAndParseJson(contentDir, "profile.json", profileSchema, errors),
    readAndParseJson(contentDir, "experience.json", experienceSchema, errors),
    readAndParseJson(contentDir, "projects.json", projectsSchema, errors),
    readAndParseJson(contentDir, "metrics.json", metricsSchema, errors),
    readAndParseJson(contentDir, "ui.json", uiDictionarySchema, errors),
  ]);

  const projectSlugs = new Set((projects ?? []).map((p) => p.slug));
  const publishedProjects = (projects ?? []).filter((p) => p.published);
  const draftProjects = (projects ?? []).filter((p) => !p.published);

  if (projects && experience) {
    experience.forEach((exp, expIdx) => {
      exp.projects.forEach((slug, projIdx) => {
        if (!projectSlugs.has(slug)) {
          errors.push(
            `experience.json [${expIdx}.projects.${projIdx}]: orphan project slug "${slug}"`,
          );
        }
      });
    });
  }

  if (projects && metrics) {
    metrics.forEach((metric, idx) => {
      if (!projectSlugs.has(metric.slug)) {
        errors.push(
          `metrics.json [${idx}.slug]: orphan project slug "${metric.slug}"`,
        );
      }
    });
  }

  let caseFilesChecked = 0;
  for (const project of publishedProjects) {
    for (const locale of LOCALES) {
      const relativeCasePath = path.join("cases", `${project.slug}.${locale}.mdx`);
      const fullCasePath = path.join(contentDir, relativeCasePath);
      try {
        const mdxSource = await readFile(fullCasePath, "utf8");
        caseFilesChecked += 1;
        if (!mdxSource.trim()) {
          errors.push(`${relativeCasePath}: MDX file is empty`);
        } else if (!/^## /m.test(mdxSource)) {
          errors.push(
            `${relativeCasePath}: MDX file must contain at least one "## " section heading`,
          );
        }
      } catch {
        errors.push(
          `${relativeCasePath}: missing MDX file for published project "${project.slug}"`,
        );
      }
    }
  }

  if (profile) {
    for (const [roleKey, fileName] of Object.entries(profile.resumes)) {
      const pdfPath = path.join(publicResumesDir, fileName);
      try {
        const buf = await readFile(pdfPath);
        if (buf.subarray(0, 4).toString("utf8") !== "%PDF") {
          errors.push(
            `public/resumes/${fileName} (profile.resumes.${roleKey}): invalid PDF signature`,
          );
        }
      } catch {
        errors.push(
          `public/resumes/${fileName} (profile.resumes.${roleKey}): PDF file not found`,
        );
      }
    }
  }

  void ui;

  return {
    ok: errors.length === 0,
    errors,
    summary: {
      totalProjects: projects?.length ?? 0,
      publishedProjects: publishedProjects.length,
      draftProjects: draftProjects.length,
      caseFilesChecked,
      metricsCount: metrics?.length ?? 0,
    },
  };
}
