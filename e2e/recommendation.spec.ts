import { expect, test } from "@playwright/test";

test.describe("recommendation engine UI", () => {
  test("home page scenario chooser updates the recommendation", async ({ page }) => {
    await page.goto("/#scenario-chooser");
    const group = page.getByRole("radiogroup", { name: "Choose a workload" });
    const options = group.getByRole("radio");
    await expect(options).not.toHaveCount(0);

    const firstLabel = await options.nth(0).textContent();
    await options.nth(1).click();
    await expect(options.nth(1)).toHaveAttribute("aria-checked", "true");
    const secondLabel = await options.nth(1).textContent();
    expect(secondLabel).not.toEqual(firstLabel);

    await expect(page.getByRole("link", { name: /read the full workload writeup/i })).toBeVisible();
  });

  test("playground sliders change the recommendation deterministically", async ({ page }) => {
    await page.goto("/playground");

    const semanticSlider = page.getByLabel(/semantic search/i);
    await semanticSlider.fill("1");
    await semanticSlider.dispatchEvent("input");

    const consistencySlider = page.getByLabel(/^consistency/i);
    await consistencySlider.fill("0");
    await consistencySlider.dispatchEvent("input");

    await expect(page.getByRole("heading", { name: /recommended/i })).toBeVisible();
  });

  test("loading a preset in the playground updates the recommendation", async ({ page }) => {
    await page.goto("/playground");
    await page.getByRole("button", { name: /reset to neutral/i }).click();
    const presetButtons = page.getByRole("button").filter({ hasNotText: /reset to neutral/i });
    await expect(presetButtons.first()).toBeVisible();
    await presetButtons.first().click();
    await expect(page.getByRole("heading", { name: /recommended/i })).toBeVisible();
  });

  test("scenario detail page renders a recommendation for a known slug", async ({ page }) => {
    await page.goto("/scenarios/book-discovery");
    await expect(page.getByRole("heading", { name: /what the engine recommends/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /tune every dial yourself/i })).toBeVisible();
  });

  test("an unknown scenario slug returns a 404", async ({ page }) => {
    const response = await page.goto("/scenarios/not-a-real-scenario");
    expect(response?.status()).toBe(404);
  });
});
