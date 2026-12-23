import { expect } from "@playwright/test";
import { Given, Then, When } from "./fixtures";

Given("I open the knowledge library", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("library/");
});

When("I search the archive for {string}", async ({ page }, query: string) => {
  await page.getByRole("searchbox", { name: "Search the archive" }).fill(query);
  await page.getByRole("combobox", { name: "Origin" }).selectOption("collected");
});

Then("the archive shows the collected Bombadil video once", async ({ page }) => {
  const entry = page.locator(".resources > li").filter({ hasText: "Bombadil" });
  await expect(entry).toHaveCount(1);
  await expect(entry.getByText("Collected", { exact: true })).toBeVisible();
  await expect(entry.getByRole("link", { name: /Original Daily/ })).toHaveAttribute("href", /\/editions\/2026-12-20\//);
  await expect(entry.getByRole("link", { name: /Bombadil/ })).toHaveAttribute("href", /u5QP7pgu1QY/);
});

Then("the knowledge library does not scroll sideways", async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
