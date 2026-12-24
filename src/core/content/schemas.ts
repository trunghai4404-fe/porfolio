import { z } from "zod";
import type { Locale } from "@/core/i18n/locales";
import { isSafeExternalUrl, isValidSlug } from "@/core/i18n/paths";

const nonEmptyString = z.string().trim().min(1, "Must not be empty");

export const localizedTextSchema = z.object({
  en: nonEmptyString,
  vi: nonEmptyString,
});

export const yearMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM format");

export const slugSchema = z
  .string()
  .refine((value) => isValidSlug(value), "Invalid lowercase kebab-case slug");

export const optionalSafeUrlSchema = z
  .string()
  .refine(
    (value) => isSafeExternalUrl(value),
    "Must be a valid http(s) or mailto URL (empty strings are not allowed; use null)",
  )
  .nullable();

export const profileSchema = z.object({
  name: nonEmptyString,
  brand: nonEmptyString,
  monogram: nonEmptyString,
  role: nonEmptyString,
  location: localizedTextSchema,
  email: z.string().email("Invalid email address"),
  github: optionalSafeUrlSchema,
  linkedin: optionalSafeUrlSchema,
  previousPortfolio: optionalSafeUrlSchema,
  available: z.boolean().nullable(),
  hero: localizedTextSchema,
  about: localizedTextSchema,
  resumes: z.object({
    frontend: nonEmptyString.refine((v) => v.endsWith(".pdf"), "Expected .pdf file"),
    fullstack: nonEmptyString.refine((v) => v.endsWith(".pdf"), "Expected .pdf file"),
  }),
  education: z.object({
    school: nonEmptyString,
    period: nonEmptyString,
    field: localizedTextSchema,
    gpa: nonEmptyString,
  }),
  awards: z.array(localizedTextSchema),
});

export const experienceItemSchema = z
  .object({
    company: nonEmptyString,
    role: nonEmptyString,
    start: yearMonthSchema,
    end: yearMonthSchema,
    projects: z.array(slugSchema).min(1),
  })
  .superRefine((item, ctx) => {
    if (item.end < item.start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: `End month (${item.end}) must not precede start month (${item.start})`,
      });
    }
  });

export const experienceSchema = z.array(experienceItemSchema);

export const projectRecordSchema = z
  .object({
    slug: slugSchema,
    title: nonEmptyString,
    kind: z.enum(["project", "work"]),
    role: nonEmptyString,
    tech: z.array(nonEmptyString).min(1),
    summary: localizedTextSchema,
    published: z.boolean(),
    featured: z.boolean(),
    order: z.number().int().positive(),
    cover: z.string().trim().min(1).nullable(),
    demo: optionalSafeUrlSchema,
    repository: optionalSafeUrlSchema,
    start: yearMonthSchema.optional(),
    end: yearMonthSchema.optional(),
  })
  .superRefine((item, ctx) => {
    if (item.start && item.end && item.end < item.start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: `End month (${item.end}) must not precede start month (${item.start})`,
      });
    }
  });

export const projectsSchema = z
  .array(projectRecordSchema)
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach((item, index) => {
      if (seen.has(item.slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, "slug"],
          message: `Duplicate project slug: ${item.slug}`,
        });
      }
      seen.add(item.slug);
    });
  });

export const metricItemSchema = z.object({
  value: nonEmptyString,
  label: localizedTextSchema,
  source: nonEmptyString,
  slug: slugSchema,
});

export const metricsSchema = z.array(metricItemSchema);

export const REQUIRED_UI_KEYS = [
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "resume",
  "contact",
  "work",
  "view",
  "open",
  "download",
  "copy",
  "copied",
  "fallback",
  "theme",
  "menu",
  "close",
  "back",
  "preview",
  "illustration",
] as const;

export const uiDictionarySchema = z
  .record(z.string(), localizedTextSchema)
  .superRefine((dict, ctx) => {
    for (const key of REQUIRED_UI_KEYS) {
      if (!(key in dict)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `Missing required UI dictionary key: ${key}`,
        });
      }
    }
  });

export type Profile = z.infer<typeof profileSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type ProjectRecord = z.infer<typeof projectRecordSchema>;
export type MetricItem = z.infer<typeof metricItemSchema>;
export type UiDictionary = z.infer<typeof uiDictionarySchema>;

export interface ProjectListItem {
  slug: string;
  title: string;
  kind: ProjectRecord["kind"];
  role: string;
  tech: string[];
  summary: string;
  featured: boolean;
  order: number;
  cover: string | null;
  demo: string | null;
  repository: string | null;
  start?: string;
  end?: string;
}

export interface LocalizedMetric {
  value: string;
  label: string;
  source: string;
  slug: string;
}

export interface ProjectDetail extends ProjectListItem {
  locale: Locale;
}
