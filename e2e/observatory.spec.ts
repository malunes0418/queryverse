import { expect, test } from "@playwright/test";

test.describe("Query Observatory", () => {
  test("switches models, updates the URL, and copies a shareable link", async ({ page, context, browserName }) => {
    await page.goto("/#observatory");

    const tablist = page.getByRole("tablist", { name: "Database model" });
    await expect(tablist).toBeVisible();

    await tablist.getByRole("tab", { name: "NoSQL" }).click();
    await expect(page).toHaveURL(/lens=document/);

    const subtypeTabs = page.getByRole("tablist", { name: "NoSQL subtype" });
    await expect(subtypeTabs).toBeVisible();
    await subtypeTabs.getByRole("tab", { name: "Graph" }).click();
    await expect(page).toHaveURL(/lens=graph/);

    await tablist.getByRole("tab", { name: "Vector" }).click();
    await expect(page).toHaveURL(/lens=vector/);
    await expect(page.getByLabel(/ANN clusters probed/)).toBeVisible();

    // Clipboard permission grants aren't supported on WebKit in Playwright;
    // the UI feedback assertion below still covers the copy action there.
    if (browserName === "chromium") {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    }
    await page.getByRole("button", { name: /copy shareable link/i }).click();
    await expect(page.getByRole("button", { name: /link copied/i })).toBeVisible();
    if (browserName === "chromium") {
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
      expect(clipboardText).toContain("lens=vector");
    }
  });

  test("keyboard arrow keys move focus between model tabs", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "WebKit does not support programmatic Tab-order focus assertions the same way");
    await page.goto("/#observatory");
    const tablist = page.getByRole("tablist", { name: "Database model" });
    const relationalTab = tablist.getByRole("tab", { name: "Relational" });
    await relationalTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(tablist.getByRole("tab", { name: "NoSQL" })).toBeFocused();
  });

  test("changing the specimen re-renders with the new book", async ({ page }) => {
    await page.goto("/#observatory");
    const select = page.locator("#specimen-select");
    const optionCount = await select.locator("option").count();
    expect(optionCount).toBeGreaterThan(1);
    const secondOption = await select.locator("option").nth(1).getAttribute("value");
    await select.selectOption(secondOption!);
    await expect(select).toHaveValue(secondOption!);
    const encoded = encodeURIComponent(secondOption!);
    await expect(page).toHaveURL(new RegExp(`isbn=${encoded}`));
  });

  test("shared URL state restores the same view on load", async ({ page }) => {
    await page.goto("/?lens=vector&isbn=978-0-000-00104-2#observatory");
    await expect(page.getByLabel(/ANN clusters probed/)).toBeVisible();
    const select = page.locator("#specimen-select");
    await expect(select).toHaveValue("978-0-000-00104-2");
  });
});
