import path from "node:path";
import { describe, expect, it } from "vitest";
import { getSiteUrl, isIndexingAllowed } from "@/core/config/site";
import { resolveSafePath } from "@/core/content/fs";

describe("resolveSafePath", () => {
  const rootDir = path.resolve("content");

  it("resolves valid relative paths inside rootDir", () => {
    expect(resolveSafePath(rootDir, "projects.json")).toBe(
      path.join(rootDir, "projects.json"),
    );
    expect(resolveSafePath(rootDir, "cases/smart-ev-charging.en.mdx")).toBe(
      path.join(rootDir, "cases", "smart-ev-charging.en.mdx"),
    );
  });

  it("blocks path traversal, absolute paths, and null bytes", () => {
    expect(() => resolveSafePath(rootDir, "../package.json")).toThrow();
    expect(() => resolveSafePath(rootDir, "cases/../../secret")).toThrow();
    expect(() => resolveSafePath(rootDir, "/etc/passwd")).toThrow();
    expect(() => resolveSafePath(rootDir, "C:\\Windows\\win.ini")).toThrow();
    expect(() => resolveSafePath(rootDir, "projects.json\0.txt")).toThrow();
    expect(() => resolveSafePath(rootDir, "")).toThrow();
  });
});

describe("site config helpers", () => {
  it("normalizes valid origins and strips trailing slash", () => {
    expect(getSiteUrl(undefined)).toBe("http://localhost:3000");
    expect(getSiteUrl("https://trunghai.dev/")).toBe("https://trunghai.dev");
  });

  it("rejects SITE_URL with paths, queries, or non-http protocols", () => {
    expect(() => getSiteUrl("https://trunghai.dev/en")).toThrow();
    expect(() => getSiteUrl("https://trunghai.dev?foo=bar")).toThrow();
    expect(() => getSiteUrl("ftp://trunghai.dev")).toThrow();
  });

  it("parses ALLOW_INDEXING strictly", () => {
    expect(isIndexingAllowed("true")).toBe(true);
    expect(isIndexingAllowed("TRUE")).toBe(true);
    expect(isIndexingAllowed("false")).toBe(false);
    expect(isIndexingAllowed(undefined)).toBe(false);
  });
});
