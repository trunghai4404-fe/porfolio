import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CubeGate } from "@/features/hero/cube-gate";
import { ArchitectureCubePoster } from "@/features/hero/poster";
import { ThemeProvider } from "@/shared/theme/theme-provider";

function mockMatchMedia({
  reducedMotion = false,
  compact = false,
}: {
  reducedMotion?: boolean;
  compact?: boolean;
}) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches:
        (query.includes("prefers-reduced-motion") && reducedMotion) ||
        (query.includes("max-width: 767px") && compact),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ArchitectureCubePoster", () => {
  it("renders fixed-size isometric SVG with TH monogram", () => {
    render(<ArchitectureCubePoster alt="Isometric Architecture Cube" />);

    const svg = screen.getByRole("img", { name: "Isometric Architecture Cube" });
    expect(svg).toHaveAttribute("viewBox", "0 0 420 420");
    expect(screen.getByText("TH")).toBeInTheDocument();
  });
});

describe("CubeGate", () => {
  it("does not load 3D scene when prefers-reduced-motion is enabled", () => {
    mockMatchMedia({ reducedMotion: true, compact: false });
    const loadScene = vi.fn();

    render(
      <ThemeProvider>
        <CubeGate
          poster={<ArchitectureCubePoster alt="Poster" />}
          enable3dLabel="Enable 3D cube"
          disable3dLabel="Show static poster"
          loadScene={loadScene}
        />
      </ThemeProvider>,
    );

    expect(loadScene).not.toHaveBeenCalled();
    expect(screen.getByRole("img", { name: "Poster" })).toBeInTheDocument();
  });

  it("does not load 3D scene when WebGL is unavailable", () => {
    mockMatchMedia({ reducedMotion: false, compact: false });
    const loadScene = vi.fn();

    render(
      <ThemeProvider>
        <CubeGate
          poster={<ArchitectureCubePoster alt="Poster" />}
          enable3dLabel="Enable 3D cube"
          disable3dLabel="Show static poster"
          loadScene={loadScene}
        />
      </ThemeProvider>,
    );

    // jsdom has no WebGL context by default
    expect(loadScene).not.toHaveBeenCalled();
    expect(screen.getByRole("img", { name: "Poster" })).toBeInTheDocument();
  });

  it("shows optional 3D toggle on compact viewports without auto-loading 3D", () => {
    mockMatchMedia({ reducedMotion: false, compact: true });
    const loadScene = vi.fn();

    render(
      <ThemeProvider>
        <CubeGate
          poster={<ArchitectureCubePoster alt="Poster" />}
          enable3dLabel="Enable 3D cube"
          disable3dLabel="Show static poster"
          loadScene={loadScene}
        />
      </ThemeProvider>,
    );

    expect(loadScene).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Enable 3D cube" }),
    ).toBeInTheDocument();
  });
});
