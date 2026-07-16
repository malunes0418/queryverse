import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/relational", "/nosql", "/vector", "/compare", "/playground", "/glossary", "/scenarios/book-discovery"];

test.describe("accessibility", () => {
  for (const path of PAGES) {
    test(`${path} has no critical or serious axe violations`, async ({ page }) => {
      await page.goto(path);
      // Let client islands (e.g. the dynamically-imported Query Observatory)
      // finish hydrating before scanning, so axe never sees a mid-hydration
      // DOM on slower engines.
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .exclude("iframe")
        // Decorative ghost numerals: aria-hidden, purely ornamental, redundant
        // with the adjacent heading text they precede (WCAG 1.4.3 exempts
        // purely decorative text with no information value of its own).
        .exclude('[class*="numbered-section-module"] [aria-hidden="true"]')
        .analyze();

      const seriousOrWorse = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );

      expect(
        seriousOrWorse,
        JSON.stringify(seriousOrWorse.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length })), null, 2),
      ).toEqual([]);
    });
  }

  test("Query Observatory tabs expose correct ARIA roles", async ({ page }) => {
    await page.goto("/#observatory");
    const tablist = page.getByRole("tablist", { name: "Database model" });
    const tabs = tablist.getByRole("tab");
    await expect(tabs).toHaveCount(3);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  });
});
