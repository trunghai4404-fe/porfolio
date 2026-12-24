import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MotionProvider } from "@/shared/motion/motion-provider";
import { Reveal } from "@/shared/motion/reveal";

describe("MotionProvider & Reveal", () => {
  it("renders content visibly without opacity: 0 waiting for JS", () => {
    render(
      <MotionProvider>
        <Reveal y={24} staggerIndex={10}>
          <p>Visible editorial content</p>
        </Reveal>
      </MotionProvider>,
    );

    const text = screen.getByText("Visible editorial content");
    expect(text).toBeInTheDocument();
    expect(text).toBeVisible();
  });
});
