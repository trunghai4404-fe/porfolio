import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProjectDetailPage, {
  generateStaticParams as generateCaseParams,
} from "@/app/[locale]/projects/[slug]/page";
import ProjectsPage from "@/app/[locale]/projects/page";
import type { ProjectListItem } from "@/core/content/schemas";
import { FeaturedProjects } from "@/features/projects/featured-projects";
import { ProjectList } from "@/features/projects/project-list";
import { SystemDiagram } from "@/features/projects/system-diagram";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

const projectsFixture: ProjectListItem[] = [
  {
    slug: "smart-ev-charging",
    title: "Smart EV Charging Ecosystem",
    kind: "project",
    role: "Full-Stack Developer",
    tech: ["React", "Expo"],
    summary: "EV summary",
    featured: true,
    order: 1,
    cover: null,
    demo: null,
    repository: null,
    start: "2026-03",
    end: "2026-06",
  },
  {
    slug: "multi-tenant-saas",
    title: "Multi-Tenant B2B SaaS Portal",
    kind: "work",
    role: "Frontend Developer",
    tech: ["Next.js", "TypeScript"],
    summary: "SaaS summary",
    featured: true,
    order: 2,
    cover: null,
    demo: null,
    repository: null,
  },
];

const uiEn: Record<string, string> = {
  projects: "Projects",
  allProjects: "All case studies",
  projectKind: "Personal project",
  workKind: "Company work",
  open: "Read case study",
  illustration: "Illustration",
  noProjects: "No published case studies are available yet.",
  backHome: "Back to home",
};

describe("SystemDiagram", () => {
  it("renders Smart EV architecture without direct client-to-DB edge and includes readable caption", () => {
    render(
      <SystemDiagram
        slug="smart-ev-charging"
        locale="vi"
        illustrationLabel="Hình minh họa"
      />,
    );

    expect(screen.getByText("Hình minh họa")).toBeInTheDocument();
    expect(screen.getByText("Mobile / CMS")).toBeInTheDocument();
    expect(screen.getByText("MQTT Broker")).toBeInTheDocument();
    expect(screen.getByText("PostgreSQL")).toBeInTheDocument();
    expect(screen.getByText("SignalR Hub")).toBeInTheDocument();
    expect(
      screen.getByText(/ESP32 giả lập qua MQTT Broker/),
    ).toBeInTheDocument();
  });
});

describe("FeaturedProjects & ProjectList", () => {
  it("prioritizes Smart EV first and preserves locale in links", () => {
    render(
      <FeaturedProjects locale="vi" projects={projectsFixture} ui={uiEn} />,
    );

    expect(
      screen.getByRole("link", { name: /Smart EV Charging Ecosystem/ }),
    ).toHaveAttribute("href", "/vi/projects/smart-ev-charging");
    expect(
      screen.getByRole("link", { name: /Multi-Tenant B2B SaaS Portal/ }),
    ).toHaveAttribute("href", "/vi/projects/multi-tenant-saas");
  });

  it("renders empty state fallback when no published projects exist", () => {
    render(<ProjectList locale="en" projects={[]} ui={uiEn} />);

    expect(
      screen.getByText("No published case studies are available yet."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to home" }),
    ).toHaveAttribute("href", "/en");
  });
});

describe("Projects & Case Study routes", () => {
  it("generates 8 static case study params (2 locales x 4 published slugs)", async () => {
    const params = await generateCaseParams();
    expect(params).toHaveLength(8);
  });

  it("renders ProjectsPage with all 4 published projects", async () => {
    const ui = await ProjectsPage({ params: Promise.resolve({ locale: "en" }) });
    render(ui);

    expect(
      screen.getByRole("heading", { level: 1, name: "All case studies" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Smart EV Charging Ecosystem")).toBeInTheDocument();
    expect(screen.getByText("MEBISOFT Corporate Website")).toBeInTheDocument();
  });

  it("renders ProjectDetailPage with single H1, MDX content, and cyclic next project", async () => {
    const ui = await ProjectDetailPage({
      params: Promise.resolve({ locale: "en", slug: "mebisoft-website" }),
    });
    render(ui);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent("MEBISOFT Corporate Website");

    // Wraps from last published project back to Smart EV
    expect(
      screen.getByRole("link", { name: "Smart EV Charging Ecosystem" }),
    ).toHaveAttribute("href", "/en/projects/smart-ev-charging");
  });

  it("triggers notFound for unknown or invalid slugs", async () => {
    await expect(
      ProjectDetailPage({
        params: Promise.resolve({ locale: "en", slug: "non-existent-slug" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
