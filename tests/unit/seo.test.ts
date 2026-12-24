import { afterEach, describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { buildPageMetadata, serializeJsonLd } from "@/core/seo/metadata";

const originalAllowIndexing = process.env.ALLOW_INDEXING;
const originalSiteUrl = process.env.SITE_URL;

afterEach(() => {
  if (originalAllowIndexing === undefined) {
    delete process.env.ALLOW_INDEXING;
  } else {
    process.env.ALLOW_INDEXING = originalAllowIndexing;
  }
  if (originalSiteUrl === undefined) {
    delete process.env.SITE_URL;
  } else {
    process.env.SITE_URL = originalSiteUrl;
  }
});

describe("sitemap and robots", () => {
  it("blocks indexing and returns empty sitemap when ALLOW_INDEXING is false", async () => {
    process.env.ALLOW_INDEXING = "false";
    process.env.SITE_URL = "http://localhost:3000";

    expect(await sitemap()).toEqual([]);
    expect(robots()).toEqual({
      rules: { userAgent: "*", disallow: "/" },
      sitemap: "http://localhost:3000/sitemap.xml",
    });
  });

  it("returns 14 localized content URLs when ALLOW_INDEXING is true", async () => {
    process.env.ALLOW_INDEXING = "true";
    process.env.SITE_URL = "https://trunghai.dev/";

    const entries = await sitemap();
    expect(entries).toHaveLength(14);
    expect(entries.some((e) => e.url === "https://trunghai.dev/")).toBe(false);
    expect(entries.some((e) => e.url === "https://trunghai.dev/en")).toBe(true);
    expect(
      entries.some(
        (e) => e.url === "https://trunghai.dev/vi/projects/smart-ev-charging",
      ),
    ).toBe(true);

    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://trunghai.dev/sitemap.xml",
    });
  });
});

describe("buildPageMetadata & serializeJsonLd", () => {
  it("generates canonical, hreflang, og:locale, and escapes < in JSON-LD", () => {
    process.env.ALLOW_INDEXING = "false";
    process.env.SITE_URL = "https://trunghai.dev";

    const meta = buildPageMetadata({
      locale: "vi",
      pathname: "/vi/projects/smart-ev-charging",
      title: "Smart EV",
      description: "Summary",
      ogType: "article",
    });

    expect(meta.alternates?.canonical).toBe(
      "https://trunghai.dev/vi/projects/smart-ev-charging",
    );
    expect(meta.alternates?.languages?.["x-default"]).toBe(
      "https://trunghai.dev/en/projects/smart-ev-charging",
    );
    expect(meta.openGraph?.locale).toBe("vi_VN");
    expect(meta.robots).toEqual({ index: false, follow: false });

    const serialized = serializeJsonLd({ name: "<script>alert(1)</script>" });
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003cscript>");
  });
});
