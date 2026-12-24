import { describe, expect, it } from "vitest";
import {
  assertLocale,
  getLocalizedText,
  isLocale,
} from "@/core/i18n/locales";
import {
  assertValidSlug,
  getHomePath,
  getProjectPath,
  getProjectsPath,
  getResumePath,
  getSectionPath,
  isSafeExternalUrl,
  isValidSlug,
  sanitizeExternalUrl,
  switchLocalePath,
} from "@/core/i18n/paths";

describe("locales", () => {
  it("validates supported locales and rejects unknown values", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("vi")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale("")).toBe(false);
    expect(isLocale(null)).toBe(false);

    expect(assertLocale("en")).toBe("en");
    expect(assertLocale("vi")).toBe("vi");
    expect(() => assertLocale("jp")).toThrowError(/Unsupported locale/);
  });

  it("resolves localized text without mixing locales", () => {
    const copy = { en: "Projects", vi: "Dự án" };
    expect(getLocalizedText(copy, "en")).toBe("Projects");
    expect(getLocalizedText(copy, "vi")).toBe("Dự án");
  });
});

describe("slug validation", () => {
  it("accepts valid lowercase kebab-case slugs", () => {
    expect(isValidSlug("smart-ev-charging")).toBe(true);
    expect(isValidSlug("mebifarm-mebieco")).toBe(true);
    expect(assertValidSlug("multi-tenant-saas")).toBe("multi-tenant-saas");
  });

  it("rejects path traversal, slashes, uppercase, and empty slugs", () => {
    expect(isValidSlug("../secret")).toBe(false);
    expect(isValidSlug("a/b")).toBe(false);
    expect(isValidSlug("%2e%2e")).toBe(false);
    expect(isValidSlug("Smart-EV")).toBe(false);
    expect(isValidSlug("")).toBe(false);
    expect(() => assertValidSlug("../etc/passwd")).toThrowError(/Invalid slug/);
  });
});

describe("route builders", () => {
  it("builds typed EN and VI routes", () => {
    expect(getHomePath("en")).toBe("/en");
    expect(getHomePath("vi")).toBe("/vi");
    expect(getProjectsPath("en")).toBe("/en/projects");
    expect(getProjectsPath("vi")).toBe("/vi/projects");
    expect(getProjectPath("en", "smart-ev-charging")).toBe(
      "/en/projects/smart-ev-charging",
    );
    expect(getProjectPath("vi", "smart-ev-charging")).toBe(
      "/vi/projects/smart-ev-charging",
    );
    expect(getResumePath("en")).toBe("/en/resume");
    expect(getResumePath("vi")).toBe("/vi/resume");
    expect(getSectionPath("vi", "experience")).toBe("/vi#experience");
  });
});

describe("switchLocalePath", () => {
  it("preserves pathname, query params, and hash when switching locales", () => {
    expect(
      switchLocalePath("/en/projects/smart-ev-charging?from=home#overview", "vi"),
    ).toBe("/vi/projects/smart-ev-charging?from=home#overview");

    expect(
      switchLocalePath("/vi/projects?tech=nextjs#featured", "en"),
    ).toBe("/en/projects?tech=nextjs#featured");

    expect(switchLocalePath("/", "vi")).toBe("/vi");
    expect(switchLocalePath("/en", "vi")).toBe("/vi");
  });

  it("rejects protocol-relative URLs, explicit schemes, and path traversal", () => {
    expect(() => switchLocalePath("//evil.com", "vi")).toThrow();
    expect(() => switchLocalePath("javascript:alert(1)", "vi")).toThrow();
    expect(() => switchLocalePath("https://example.com/en", "vi")).toThrow();
    expect(() => switchLocalePath("/en/../secret", "vi")).toThrow();
    expect(() => switchLocalePath("/en/%2e%2e/secret", "vi")).toThrow();
  });
});

describe("external URL sanitization", () => {
  it("allows https, http, and mailto URLs", () => {
    expect(isSafeExternalUrl("https://github.com/example")).toBe(true);
    expect(isSafeExternalUrl("http://localhost:3000")).toBe(true);
    expect(isSafeExternalUrl("mailto:hello@example.com")).toBe(true);
    expect(sanitizeExternalUrl("  https://example.com/path  ")).toBe(
      "https://example.com/path",
    );
  });

  it("rejects javascript, data, vbscript, file, and relative URLs", () => {
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("  JAVASCRIPT:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeExternalUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeExternalUrl("file:///etc/passwd")).toBeNull();
    expect(sanitizeExternalUrl("/en/projects")).toBeNull();
    expect(isSafeExternalUrl("javascript:void(0)")).toBe(false);
  });
});
