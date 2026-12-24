import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { getMetrics } from "@/core/content/loaders";
import type {
  ExperienceItem,
  LocalizedMetric,
  Profile,
  ProjectListItem,
} from "@/core/content/schemas";
import { formatDateRange, formatYearMonth } from "@/core/i18n/dates";
import { Experience } from "@/features/experience/experience";
import { About } from "@/features/profile/about";
import { Highlights } from "@/features/profile/highlights";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

const profileFixture: Profile = {
  name: "Lê Hồng Trung Hải",
  brand: "TrungHai.",
  monogram: "TH",
  role: "Software Engineer",
  location: {
    en: "Ho Chi Minh City, Vietnam",
    vi: "TP. Hồ Chí Minh, Việt Nam",
  },
  email: "trunghai4404@gmail.com",
  github: "https://github.com/trunghai4404-fe",
  linkedin: "https://www.linkedin.com/in/le-hong-trung-hai/",
  previousPortfolio: null,
  available: null,
  hero: { en: "Hero EN", vi: "Hero VI" },
  about: {
    en: "My focus is frontend engineering with React, Next.js and TypeScript.",
    vi: "Tôi tập trung vào frontend với React, Next.js và TypeScript.",
  },
  resumes: {
    frontend: "LeHongTrungHai-FrontendDeveloper.pdf",
    fullstack: "LeHongTrungHai-Full-StackDeveloper.pdf",
  },
  education: {
    school: "Ho Chi Minh City University of Technology (HUTECH)",
    period: "2022–2026",
    field: { en: "Information Technology", vi: "Công nghệ thông tin" },
    gpa: "3.48/4.00",
  },
  awards: [],
};

const experienceFixture: ExperienceItem[] = [
  {
    company: "MEBISOFT Joint Stock Company",
    role: "Frontend Developer",
    start: "2025-11",
    end: "2026-12",
    projects: ["multi-tenant-saas", "mebifarm-mebieco", "mebisoft-website"],
  },
];

const projectsFixture: ProjectListItem[] = [
  {
    slug: "smart-ev-charging",
    title: "Smart EV Charging Ecosystem",
    kind: "project",
    role: "Full-Stack Developer",
    tech: ["React", "Expo"],
    summary: "Personal EV project",
    featured: true,
    order: 1,
    cover: null,
    demo: null,
    repository: null,
  },
  {
    slug: "multi-tenant-saas",
    title: "Multi-Tenant B2B SaaS Portal",
    kind: "work",
    role: "Frontend Developer",
    tech: ["Next.js", "TypeScript"],
    summary: "Shared admin frontend",
    featured: true,
    order: 2,
    cover: null,
    demo: null,
    repository: null,
  },
  {
    slug: "mebifarm-mebieco",
    title: "MebiFarm & Mebieco",
    kind: "work",
    role: "Frontend Developer",
    tech: ["Next.js", "Redux Toolkit"],
    summary: "E-commerce storefronts",
    featured: true,
    order: 3,
    cover: null,
    demo: null,
    repository: null,
  },
  {
    slug: "mebisoft-website",
    title: "MEBISOFT Corporate Website",
    kind: "work",
    role: "Frontend Developer",
    tech: ["HTML5", "GSAP"],
    summary: "Corporate website",
    featured: true,
    order: 4,
    cover: null,
    demo: null,
    repository: null,
  },
];

const metricsFixture: LocalizedMetric[] = [
  {
    value: ">90/100",
    label: "PageSpeed Insights · MEBISOFT",
    source: "Frontend CV, Performance",
    slug: "mebisoft-website",
  },
  {
    value: "4",
    label: "Connected systems · Smart EV",
    source: "Project overview: API, CMS, app, simulator",
    slug: "smart-ev-charging",
  },
  {
    value: "16",
    label: "xUnit tests · Smart EV",
    source: "Project overview: pricing 7 + suggestions 9",
    slug: "smart-ev-charging",
  },
];

describe("UTC date formatting", () => {
  it("formats YYYY-MM consistently without substituting Present", () => {
    expect(formatYearMonth("2025-11", "en")).toContain("2025");
    expect(formatDateRange("2025-11", "2026-12", "en")).not.toMatch(/present/i);
    expect(formatDateRange("2025-11", "2026-12", "vi")).toContain("2026");
  });
});

describe("Highlights & draft metric filtering", () => {
  it("renders >90/100, 4, and 16 verbatim with sources", () => {
    render(<Highlights locale="en" metrics={metricsFixture} ariaLabel="Highlights" />);

    expect(screen.getByText(">90/100")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("16")).toBeInTheDocument();
    expect(screen.getByText("Frontend CV, Performance")).toBeInTheDocument();
  });

  it("hides metrics pointing to unpublished draft projects", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "trunghai-metrics-"));
    tempDirs.push(root);
    const contentDir = path.join(root, "content");
    await cp(path.resolve("content"), contentDir, { recursive: true });

    const projectsPath = path.join(contentDir, "projects.json");
    const raw = JSON.parse(await readFile(projectsPath, "utf8")) as Array<
      Record<string, unknown>
    >;
    raw[0].published = false; // smart-ev-charging -> draft
    await writeFile(projectsPath, JSON.stringify(raw, null, 2));

    const visibleMetrics = await getMetrics("en", contentDir);
    expect(visibleMetrics.some((m) => m.slug === "smart-ev-charging")).toBe(
      false,
    );
    expect(visibleMetrics.some((m) => m.slug === "mebisoft-website")).toBe(
      true,
    );
  });
});

describe("About section", () => {
  it("renders typographic about copy without stock avatar img", () => {
    const { container } = render(
      <About
        locale="vi"
        profile={profileFixture}
        ui={{ about: "Giới thiệu", education: "Học vấn" }}
      />,
    );

    expect(
      screen.getByText(
        "Tôi tập trung vào frontend với React, Next.js và TypeScript.",
      ),
    ).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });
});

describe("Experience section & accordion", () => {
  it("renders 1 company, 3 work items excluding Smart EV, and toggles with focus preserved", () => {
    render(
      <Experience
        locale="en"
        experience={experienceFixture}
        projects={projectsFixture}
        ui={{ experience: "Experience" }}
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "MEBISOFT Joint Stock Company",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Multi-Tenant B2B SaaS Portal")).toBeInTheDocument();
    expect(screen.getByText("MebiFarm & Mebieco")).toBeInTheDocument();
    expect(screen.getByText("MEBISOFT Corporate Website")).toBeInTheDocument();
    expect(
      screen.queryByText("Smart EV Charging Ecosystem"),
    ).not.toBeInTheDocument();

    const firstTrigger = screen.getByRole("button", {
      name: /Multi-Tenant B2B SaaS Portal/,
    });
    const secondTrigger = screen.getByRole("button", {
      name: /MebiFarm & Mebieco/,
    });

    expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    expect(secondTrigger).toHaveAttribute("aria-expanded", "false");

    secondTrigger.focus();
    fireEvent.click(secondTrigger);

    expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
    expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    expect(secondTrigger).toHaveFocus();
  });
});
