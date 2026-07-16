import { expect, test } from "@playwright/test";

test.describe("global navigation", () => {
  test("home page renders the hero and primary nav", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("link", { name: /queryverse/i })).toBeVisible();
  });

  test("skip link jumps focus to main content", async ({ page, browserName }) => {
    // WebKit only moves keyboard focus to links when "Full Keyboard Access"
    // is enabled (off by default in real Safari too), so Tab-to-link
    // assertions aren't meaningful there.
    test.skip(browserName === "webkit", "WebKit does not Tab to links by default");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  for (const [path, headingPattern] of [
    ["/relational", /relational/i],
    ["/nosql", /nosql/i],
    ["/vector", /vector/i],
    ["/compare", /comparing the models/i],
    ["/playground", /playground/i],
    ["/glossary", /glossary/i],
    ["/scenarios/book-discovery", /book discovery/i],
  ] as const) {
    test(`${path} renders its chapter heading`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(headingPattern);
    });
  }

  test("404 page renders for an unknown route", async ({ page }) => {
    const response = await page.goto("/this-route-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: /home/i }).first().click();
    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:\d+\/(\?.*)?$/);
  });

  test("footer and header links reach real pages", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("banner").getByRole("navigation");
    const hrefs = await nav.getByRole("link").evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")).filter((href): href is string => !!href && href.startsWith("/")),
    );
    for (const href of hrefs) {
      const response = await page.request.get(href);
      expect(response.status(), `expected ${href} to resolve`).toBeLessThan(400);
    }
  });
});
