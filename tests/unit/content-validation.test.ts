import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { getMetrics, getProfile, getUiDictionary } from "@/core/content/loaders";
import { getCase, getProjects } from "@/core/content/projects";
import { validateContentDirectory } from "@/core/content/validator";

const tempDirs: string[] = [];

async function createTempContentCopy(): Promise<{
  contentDir: string;
  resumesDir: string;
}> {
  const root = await mkdtemp(path.join(os.tmpdir(), "trunghai-content-"));
  tempDirs.push(root);
  const contentDir = path.join(root, "content");
  const resumesDir = path.join(root, "resumes");
  await cp(path.resolve("content"), contentDir, { recursive: true });
  await cp(path.resolve("public/resumes"), resumesDir, { recursive: true });
  return { contentDir, resumesDir };
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("production content integrity", () => {
  it("validates 4 published projects, 8 MDX case files, metrics, and PDFs", async () => {
    const result = await validateContentDirectory(
      path.resolve("content"),
      path.resolve("public/resumes"),
    );

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.summary.publishedProjects).toBe(4);
    expect(result.summary.caseFilesChecked).toBe(8);
  });

  it("loads 4 published projects in order without leaking MDX body, and compiles EN/VI cases", async () => {
    const projectsEn = await getProjects("en");
    const projectsVi = await getProjects("vi");

    expect(projectsEn).toHaveLength(4);
    expect(projectsVi).toHaveLength(4);
    expect(projectsEn[0].slug).toBe("smart-ev-charging");
    expect("rawSource" in projectsEn[0]).toBe(false);

    const caseEn = await getCase("en", "smart-ev-charging");
    const caseVi = await getCase("vi", "smart-ev-charging");
    expect(caseEn).not.toBeNull();
    expect(caseVi).not.toBeNull();
    expect(caseEn?.project.slug).toBe("smart-ev-charging");
    expect(caseVi?.project.locale).toBe("vi");

    const profile = await getProfile();
    expect(profile.name).toBe("Lê Hồng Trung Hải");

    const metricsEn = await getMetrics("en");
    expect(metricsEn).toHaveLength(3);

    const uiVi = await getUiDictionary("vi");
    expect(uiVi.projects).toBe("Dự án");
  });
});

describe("content negative cases", () => {
  it("excludes draft projects from getProjects and returns null in getCase", async () => {
    const { contentDir } = await createTempContentCopy();
    const projectsPath = path.join(contentDir, "projects.json");
    const projects = JSON.parse(await readFile(projectsPath, "utf8")) as Array<
      Record<string, unknown>
    >;

    projects.push({
      slug: "draft-case",
      title: "Draft Case",
      kind: "project",
      role: "Software Engineer",
      tech: ["Next.js"],
      summary: { en: "Draft summary", vi: "Bản nháp" },
      published: false,
      featured: false,
      order: 99,
      cover: null,
      demo: null,
      repository: null,
    });
    await writeFile(projectsPath, JSON.stringify(projects, null, 2));

    const list = await getProjects("en", contentDir);
    expect(list.some((item) => item.slug === "draft-case")).toBe(false);
    expect(await getCase("en", "draft-case", contentDir)).toBeNull();
  });

  it("reports missing vi translation", async () => {
    const { contentDir, resumesDir } = await createTempContentCopy();
    const uiPath = path.join(contentDir, "ui.json");
    const ui = JSON.parse(await readFile(uiPath, "utf8")) as Record<
      string,
      { en: string; vi: string }
    >;
    ui.projects.vi = "";
    await writeFile(uiPath, JSON.stringify(ui, null, 2));

    const result = await validateContentDirectory(contentDir, resumesDir);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("ui.json [projects.vi]"))).toBe(true);
  });

  it("reports duplicate project slugs", async () => {
    const { contentDir, resumesDir } = await createTempContentCopy();
    const projectsPath = path.join(contentDir, "projects.json");
    const projects = JSON.parse(await readFile(projectsPath, "utf8")) as Array<
      Record<string, unknown>
    >;
    projects.push({ ...projects[0], order: 5 });
    await writeFile(projectsPath, JSON.stringify(projects, null, 2));

    const result = await validateContentDirectory(contentDir, resumesDir);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("Duplicate project slug"))).toBe(
      true,
    );
  });

  it("rejects empty string links and javascript: URLs", async () => {
    const { contentDir, resumesDir } = await createTempContentCopy();
    const projectsPath = path.join(contentDir, "projects.json");
    const projects = JSON.parse(await readFile(projectsPath, "utf8")) as Array<
      Record<string, unknown>
    >;
    projects[0].demo = "";
    projects[0].repository = "javascript:alert(1)";
    await writeFile(projectsPath, JSON.stringify(projects, null, 2));

    const result = await validateContentDirectory(contentDir, resumesDir);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("0.demo"))).toBe(true);
    expect(result.errors.some((e) => e.includes("0.repository"))).toBe(true);
  });

  it("reports missing MDX file for published project and missing PDF", async () => {
    const { contentDir, resumesDir } = await createTempContentCopy();
    await rm(path.join(contentDir, "cases", "smart-ev-charging.vi.mdx"));
    await rm(path.join(resumesDir, "LeHongTrungHai-FrontendDeveloper.pdf"));

    const result = await validateContentDirectory(contentDir, resumesDir);
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((e) => e.includes("smart-ev-charging.vi.mdx")),
    ).toBe(true);
    expect(
      result.errors.some((e) =>
        e.includes("LeHongTrungHai-FrontendDeveloper.pdf"),
      ),
    ).toBe(true);
  });

  it("reports orphan metric slug", async () => {
    const { contentDir, resumesDir } = await createTempContentCopy();
    const metricsPath = path.join(contentDir, "metrics.json");
    const metrics = JSON.parse(await readFile(metricsPath, "utf8")) as Array<
      Record<string, unknown>
    >;
    metrics[0].slug = "non-existent-slug";
    await writeFile(metricsPath, JSON.stringify(metrics, null, 2));

    const result = await validateContentDirectory(contentDir, resumesDir);
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((e) => e.includes("orphan project slug")),
    ).toBe(true);
  });
});
