import "server-only";

import { stat } from "node:fs/promises";
import path from "node:path";
import type { Profile } from "./schemas";
import { resolveSafePath } from "./fs";

const DEFAULT_PUBLIC_RESUMES_DIR = path.resolve(
  process.cwd(),
  "public",
  "resumes",
);

export interface ResumeFileMeta {
  id: "frontend" | "fullstack";
  fileName: string;
  href: string;
  sizeBytes: number;
  sizeLabel: string;
}

function formatFileSizeKb(bytes: number): string {
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

/**
 * Reads actual PDF file sizes from public/resumes without prefetching or exposing filesystem paths.
 */
export async function getResumeFiles(
  resumes: Profile["resumes"],
  publicResumesDir: string = DEFAULT_PUBLIC_RESUMES_DIR,
): Promise<ResumeFileMeta[]> {
  const entries: Array<{ id: "frontend" | "fullstack"; fileName: string }> = [
    { id: "frontend", fileName: resumes.frontend },
    { id: "fullstack", fileName: resumes.fullstack },
  ];

  return Promise.all(
    entries.map(async ({ id, fileName }) => {
      const safePath = resolveSafePath(publicResumesDir, fileName);
      const info = await stat(safePath);

      return {
        id,
        fileName,
        href: `/resumes/${fileName}`,
        sizeBytes: info.size,
        sizeLabel: formatFileSizeKb(info.size),
      };
    }),
  );
}
