import { ActionLink } from "./action-link";
import { Button } from "./button";
import { SectionHeading } from "./section-heading";
import { ThemeToggle } from "./theme-toggle";

/**
 * Internal design-system verification fixture for states, contrast, and 320px Vietnamese reflow.
 * Not mounted as a public route or included in sitemap.
 */
export function DesignSystemFixture() {
  return (
    <section
      aria-label="Design system fixture"
      className="space-y-8 rounded-preview border border-border bg-surface p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <SectionHeading
          as="h2"
          eyebrow="Design Tokens / AA Contrast"
          title="Lê Hồng Trung Hải — Kỹ sư phần mềm"
          description="Kiểm tra xuống dòng tiếng Việt ở màn hình 320px với dấu thanh đầy đủ và chiều rộng tối đa 68ch."
        />
        <ThemeToggle />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">Primary Action</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link Button</Button>
        <Button variant="primary" disabled>
          Disabled
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <ActionLink href="#design-fixture" variant="inline">
          Inline Action Link
        </ActionLink>
        <ActionLink href="#design-fixture" variant="nav">
          Nav Link
        </ActionLink>
        <ActionLink href="#design-fixture" variant="subtle">
          Subtle Link
        </ActionLink>
      </div>
    </section>
  );
}
