import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Portfolio E2E, SEO, Accessibility, and Performance", () => {
  test("EN -> Smart EV -> VI -> Resume -> PDFs flow without console errors", async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.goto("/en");
    await expect(
      page.getByRole("heading", { level: 1, name: "Lê Hồng Trung Hải" }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Read case study: Smart EV Charging Ecosystem/ })
      .click();
    await expect(page).toHaveURL(/\/en\/projects\/smart-ev-charging$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Smart EV Charging Ecosystem" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "vi", exact: true }).click();
    await expect(page).toHaveURL(/\/vi\/projects\/smart-ev-charging$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");

    await page.getByRole("link", { name: "CV", exact: true }).click();
    await expect(page).toHaveURL(/\/vi\/resume$/);

    for (const pdfPath of [
      "/resumes/LeHongTrungHai-FrontendDeveloper.pdf",
      "/resumes/LeHongTrungHai-Full-StackDeveloper.pdf",
    ]) {
      const response = await request.get(pdfPath);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
      const body = await response.body();
      expect(body.subarray(0, 4).toString("utf8")).toBe("%PDF");
    }

    expect(errors).toEqual([]);
  });

  test("SEO canonical, hreflang, JSON-LD, and 404 on invalid slug", async ({
    page,
  }) => {
    await page.goto("/en/projects/smart-ev-charging");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="vi"]')).toHaveCount(1);
    await expect(
      page.locator('link[rel="alternate"][hreflang="x-default"]'),
    ).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);

    const badRes = await page.goto("/en/projects/does-not-exist");
    expect(badRes?.status()).toBe(404);
  });

  test("responsive layout has zero horizontal overflow from 320px to 1440px", async ({
    page,
  }) => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/vi");
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow, `Overflow detected at ${width}px`).toBe(false);
    }
  });

  test("passes Axe accessibility checks across templates in dark and light themes", async ({
    page,
  }) => {
    for (const route of [
      "/en",
      "/vi",
      "/en/projects",
      "/en/projects/smart-ev-charging",
      "/en/resume",
    ]) {
      await page.goto(route);
      const darkResults = await new AxeBuilder({ page }).analyze();
      const darkSerious = darkResults.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      if (darkSerious.length > 0) {
        console.log("AXE_DARK_VIOLATIONS", route, JSON.stringify(darkSerious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.html) }))));
      }
      expect(darkSerious, `Dark Axe violations on ${route}`).toEqual([]);
    }

    await page.goto("/en");
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    const lightResults = await new AxeBuilder({ page }).analyze();
    const lightSerious = lightResults.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    if (lightSerious.length > 0) {
      console.log("AXE_LIGHT_VIOLATIONS", JSON.stringify(lightSerious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.html) }))));
    }
    expect(lightSerious, "Light Axe violations on /en").toEqual([]);
  });

  test("reduced motion keeps SVG poster and avoids loading 3D chunk", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const requests: string[] = [];
    page.on("request", (req) => requests.push(req.url()));

    await page.goto("/en");
    await expect(
      page.getByRole("img", { name: /Architecture Cube/ }),
    ).toBeVisible();
    expect(requests.some((u) => u.includes("0ztvcebbuocrx"))).toBe(false);
    await context.close();
  });

  test("records cold-load JS transfer and lab CLS across 3 runs per route", async ({
    browser,
  }) => {
    const routes = [
      "/en",
      "/vi",
      "/en/projects/smart-ev-charging",
      "/en/resume",
    ];

    for (const route of routes) {
      const jsBytesList: number[] = [];
      const clsList: number[] = [];

      for (let run = 0; run < 3; run += 1) {
        const context = await browser.newContext({ reducedMotion: "reduce" });
        const page = await context.newPage();
        let jsTransfer = 0;

        page.on("response", async (res) => {
          if (res.url().includes("/_next/static/") && res.url().endsWith(".js")) {
            const headers = res.headers();
            const len = Number(headers["content-length"] ?? 0);
            jsTransfer += Number.isFinite(len) && len > 0 ? len : (await res.body()).length;
          }
        });

        await page.goto(route, { waitUntil: "networkidle" });
        const cls = await page.evaluate(() => {
          let total = 0;
          const entries = performance.getEntriesByType("layout-shift") as Array<
            PerformanceEntry & { value: number; hadRecentInput: boolean }
          >;
          for (const e of entries) {
            if (!e.hadRecentInput) total += e.value;
          }
          return total;
        });

        jsBytesList.push(jsTransfer);
        clsList.push(cls);
        await context.close();
      }

      const sortedJs = [...jsBytesList].sort((a, b) => a - b);
      const medianJsKiB = (sortedJs[1] / 1024).toFixed(2);
      const maxCls = Math.max(...clsList).toFixed(4);
      console.log(
        `PERF_LAB route=${route} median_js_kib=${medianJsKiB} max_cls=${maxCls} runs=${jsBytesList.join(",")}`,
      );
      expect(Number(maxCls)).toBeLessThanOrEqual(0.1);
    }
  });
});
