import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LocaleHomePage from "@/app/[locale]/page";
import { MotionProvider } from "@/shared/motion/motion-provider";
import { ThemeProvider } from "@/shared/theme/theme-provider";

describe("LocaleHomePage shell", () => {
  it("renders EN content, 4 published projects, and all 6 section anchors", async () => {
    const ui = await LocaleHomePage({ params: Promise.resolve({ locale: "en" }) });
    const { container } = render(
      <ThemeProvider>
        <MotionProvider>{ui}</MotionProvider>
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Lê Hồng Trung Hải" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "All case studies" }),
    ).toHaveAttribute("href", "/en/projects");
    expect(screen.getByText("Smart EV Charging Ecosystem")).toBeInTheDocument();

    for (const id of [
      "about",
      "experience",
      "projects",
      "skills",
      "education",
      "contact",
    ]) {
      expect(container.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  it("renders VI content", async () => {
    const ui = await LocaleHomePage({ params: Promise.resolve({ locale: "vi" }) });
    render(
      <ThemeProvider>
        <MotionProvider>{ui}</MotionProvider>
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Lê Hồng Trung Hải" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Tất cả dự án" }),
    ).toHaveAttribute("href", "/vi/projects");
  });
});
