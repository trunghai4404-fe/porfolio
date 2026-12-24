import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { ActionLink } from "@/shared/ui/action-link";
import { Button } from "@/shared/ui/button";
import { DesignSystemFixture } from "@/shared/ui/design-system-fixture";
import { SectionHeading } from "@/shared/ui/section-heading";
import { ThemeToggle } from "@/shared/ui/theme-toggle";

describe("Button primitive", () => {
  it("renders semantic variants and disabled state", () => {
    render(
      <div>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="primary" disabled>
          Disabled
        </Button>
      </div>,
    );

    const primary = screen.getByRole("button", { name: "Primary" });
    expect(primary).toHaveClass("bg-accent", "text-on-accent");
    expect(screen.getByRole("button", { name: "Secondary" })).toHaveClass(
      "bg-surface",
      "text-foreground",
    );
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled();
  });

  it("supports asChild rendering as an anchor", () => {
    render(
      <Button asChild variant="primary">
        <a href="#projects">Projects</a>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "#projects");
    expect(link).toHaveClass("bg-accent", "text-on-accent");
  });
});

describe("ActionLink primitive", () => {
  it("sets rel=noopener noreferrer for external _blank links", () => {
    render(
      <ActionLink href="https://github.com/example" target="_blank">
        GitHub
      </ActionLink>,
    );

    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});

describe("SectionHeading primitive", () => {
  it("renders Vietnamese title without truncation classes", () => {
    render(
      <SectionHeading
        as="h2"
        eyebrow="Test"
        title="Lê Hồng Trung Hải — Kỹ sư phần mềm"
      />,
    );

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Lê Hồng Trung Hải — Kỹ sư phần mềm",
    });
    expect(heading).toHaveClass("break-words");
    expect(heading).not.toHaveClass("truncate");
  });
});

describe("ThemeToggle", () => {
  it("toggles between dark and light themes", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole("button", {
      name: "Switch to light theme",
    });
    fireEvent.click(toggle);

    expect(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeInTheDocument();
  });
});

describe("DesignSystemFixture", () => {
  it("renders all states and long Vietnamese copy", () => {
    render(
      <ThemeProvider>
        <DesignSystemFixture />
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Lê Hồng Trung Hải — Kỹ sư phần mềm",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled();
    expect(
      screen.getByRole("link", { name: "Inline Action Link" }),
    ).toBeInTheDocument();
  });
});
