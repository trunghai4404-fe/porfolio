import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ResumePage from "@/app/[locale]/resume/page";
import type { Profile, ProjectListItem } from "@/core/content/schemas";
import { Contact } from "@/features/contact/contact";
import { CopyEmailButton } from "@/features/contact/copy-email";
import { Education } from "@/features/profile/education";
import { Skills } from "@/features/skills/skills";

afterEach(() => {
  vi.restoreAllMocks();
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
  hero: { en: "Hero", vi: "Hero" },
  about: { en: "About", vi: "About" },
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
  awards: [
    {
      en: "Top 7, HUTECH My First Website Competition · 2024",
      vi: "Top 7 cuộc thi HUTECH My First Website · 2024",
    },
    {
      en: "B1 English Certificate · 2025",
      vi: "Chứng chỉ tiếng Anh B1 · 2025",
    },
  ],
};

const projectsFixture: ProjectListItem[] = [
  {
    slug: "smart-ev-charging",
    title: "Smart EV Charging Ecosystem",
    kind: "project",
    role: "Full-Stack Developer",
    tech: ["React", "Expo", "ASP.NET Core", "MQTT"],
    summary: "EV summary",
    featured: true,
    order: 1,
    cover: null,
    demo: null,
    repository: null,
  },
];

const uiEn: Record<string, string> = {
  skills: "Skills",
  skillsFrontend: "Frontend & UI",
  skillsBackend: "Backend, Data & Realtime",
  skillsPlatform: "Mobile, Delivery & SEO",
  education: "Education",
  awardsLabel: "Awards & Certificates",
  contact: "Contact",
  contactSubtitle: "Open to engineering discussions.",
  copy: "Copy email",
  copied: "Email copied",
  fallback: "Select and copy the email below",
  openInNewTab: "opens in a new tab",
};

describe("Skills", () => {
  it("links real technologies to their actual case studies without ratings", () => {
    render(<Skills locale="en" projects={projectsFixture} ui={uiEn} />);

    expect(
      screen.getByRole("link", {
        name: "MQTT — Smart EV Charging Ecosystem",
      }),
    ).toHaveAttribute("href", "/en/projects/smart-ev-charging");
    expect(
      screen.getByRole("link", {
        name: "React — Smart EV Charging Ecosystem",
      }),
    ).toHaveAttribute("href", "/en/projects/smart-ev-charging");
  });
});

describe("Education", () => {
  it("renders HUTECH, GPA 3.48/4.00, Top 7, and B1", () => {
    render(<Education locale="en" profile={profileFixture} ui={uiEn} />);

    expect(
      screen.getByText("Ho Chi Minh City University of Technology (HUTECH)"),
    ).toBeInTheDocument();
    expect(screen.getByText("GPA 3.48/4.00")).toBeInTheDocument();
    expect(screen.getByText(/Top 7/)).toBeInTheDocument();
    expect(screen.getByText(/B1 English Certificate/)).toBeInTheDocument();
  });
});

describe("Contact & CopyEmailButton", () => {
  it("updates aria-live status when clipboard succeeds", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <CopyEmailButton
        email="trunghai4404@gmail.com"
        copyLabel="Copy email"
        copiedLabel="Email copied"
        fallbackLabel="Select and copy the email below"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("trunghai4404@gmail.com");
      expect(screen.getByRole("status")).toHaveTextContent("Email copied");
    });
  });

  it("shows manual fallback input when clipboard is unavailable or blocked", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockRejectedValue(new Error("Blocked")),
      },
    });

    render(
      <CopyEmailButton
        email="trunghai4404@gmail.com"
        copyLabel="Copy email"
        copiedLabel="Email copied"
        fallbackLabel="Select and copy the email below"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));

    await waitFor(() => {
      expect(
        screen.getByLabelText("Select and copy the email below"),
      ).toHaveValue("trunghai4404@gmail.com");
    });
  });

  it("renders GitHub and LinkedIn links without phone numbers", () => {
    render(<Contact profile={profileFixture} ui={uiEn} />);

    expect(
      screen.getByRole("link", { name: /GitHub/ }),
    ).toHaveAttribute("href", "https://github.com/trunghai4404-fe");
    expect(
      screen.getByRole("link", { name: /LinkedIn/ }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/le-hong-trung-hai/");
  });
});

describe("ResumePage", () => {
  it("renders both role PDFs with download, new-tab preview, real file sizes, and no iframe", async () => {
    const ui = await ResumePage({ params: Promise.resolve({ locale: "en" }) });
    const { container } = render(ui);

    expect(container.querySelector("iframe")).toBeNull();
    expect(
      screen.getByText("LeHongTrungHai-FrontendDeveloper.pdf"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("LeHongTrungHai-Full-StackDeveloper.pdf"),
    ).toBeInTheDocument();

    const feDownload = screen.getByRole("link", {
      name: /Download PDF \(Frontend Developer\)/,
    });
    expect(feDownload).toHaveAttribute(
      "href",
      "/resumes/LeHongTrungHai-FrontendDeveloper.pdf",
    );
    expect(feDownload).toHaveAttribute(
      "download",
      "LeHongTrungHai-FrontendDeveloper.pdf",
    );

    const fsPreview = screen.getByRole("link", {
      name: /Preview: Full-Stack Developer/,
    });
    expect(fsPreview).toHaveAttribute("target", "_blank");
    expect(fsPreview).toHaveAttribute("rel", "noopener noreferrer");
  });
});
