import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Footer } from "@/shared/layout/footer";
import { Header } from "@/shared/layout/header";
import { LocaleSwitch } from "@/shared/layout/locale-switch";
import { MobileNav } from "@/shared/layout/mobile-nav";
import { buildNavItems } from "@/shared/layout/nav-items";
import { ThemeProvider } from "@/shared/theme/theme-provider";

const mockPush = vi.fn();
let mockPathname = "/en";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: mockPush }),
}));

const uiFixture: Record<string, string> = {
  about: "About",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  contact: "Contact",
  primaryNav: "Primary navigation",
  mobileNav: "Mobile navigation",
  languageSwitch: "Language switcher",
  switchToLight: "Switch to light theme",
  switchToDark: "Switch to dark theme",
  menu: "Open navigation",
  close: "Close",
  footerNote: "Built with Next.js, TypeScript, and Tailwind CSS.",
};

describe("Header navigation", () => {
  beforeEach(() => {
    mockPathname = "/en";
    mockPush.mockReset();
  });

  it("renders wordmark, 6 real section anchors, and zero empty links", () => {
    render(
      <ThemeProvider>
        <Header locale="en" brand="TrungHai." ui={uiFixture} />
      </ThemeProvider>,
    );

    const nav = screen.getByRole("navigation", { name: "Primary navigation" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(6);

    const expectedHrefs = [
      "/en#about",
      "/en#experience",
      "/en#projects",
      "/en#skills",
      "/en#education",
      "/en#contact",
    ];
    links.forEach((link, index) => {
      const href = link.getAttribute("href");
      expect(href).toBe(expectedHrefs[index]);
      expect(href).not.toBe("");
      expect(href).not.toBe("#");
    });
  });
});

describe("LocaleSwitch", () => {
  beforeEach(() => {
    mockPathname = "/en/projects/smart-ev-charging";
    mockPush.mockReset();
  });

  it("marks active locale with aria-current=page and preserves deep link query/hash", () => {
    window.history.replaceState(
      {},
      "",
      "/en/projects/smart-ev-charging?from=home#overview",
    );

    render(<LocaleSwitch locale="en" ariaLabel="Language switcher" />);

    const enLink = screen.getByRole("link", { name: "en" });
    const viLink = screen.getByRole("link", { name: "vi" });

    expect(enLink).toHaveAttribute("aria-current", "page");
    expect(viLink).not.toHaveAttribute("aria-current");
    expect(viLink).toHaveAttribute("href", "/vi/projects/smart-ev-charging");

    fireEvent.click(viLink);
    expect(mockPush).toHaveBeenCalledWith(
      "/vi/projects/smart-ev-charging?from=home#overview",
    );
  });
});

describe("MobileNav sheet", () => {
  it("opens on trigger click, closes on anchor click, and closes on Escape restoring focus", async () => {
    const items = buildNavItems("vi", uiFixture);
    render(
      <ThemeProvider>
        <MobileNav
          locale="vi"
          brand="TrungHai."
          items={items}
          resumeLabel="CV"
          menuLabel="Mở điều hướng"
          closeLabel="Đóng"
          navLabel="Điều hướng di động"
          languageLabel="Chuyển ngôn ngữ"
          switchToLightLabel="Chuyển sang giao diện sáng"
          switchToDarkLabel="Chuyển sang giao diện tối"
        />
      </ThemeProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Mở điều hướng" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });

    fireEvent.click(trigger);
    const navLink = screen.getByRole("link", { name: "Projects" });
    fireEvent.click(navLink);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Footer", () => {
  it("renders valid email and external links with rel=noopener noreferrer", () => {
    render(
      <Footer
        profile={{
          name: "Lê Hồng Trung Hải",
          brand: "TrungHai.",
          monogram: "TH",
          role: "Software Engineer",
          location: { en: "HCMC", vi: "TP.HCM" },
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
            school: "HUTECH",
            period: "2022–2026",
            field: { en: "IT", vi: "CNTT" },
            gpa: "3.48/4.00",
          },
          awards: [],
        }}
        ui={uiFixture}
      />,
    );

    expect(
      screen.getByRole("link", { name: "trunghai4404@gmail.com" }),
    ).toHaveAttribute("href", "mailto:trunghai4404@gmail.com");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
});
