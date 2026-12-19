import { expect } from "@playwright/test";
import { Given, Then, When } from "./fixtures";

let savedTitle = "";

When("I save the first pick and finish the briefing", async ({ page }) => {
  const first = page.locator("[data-item-row]").first();
  savedTitle = await first.getByRole("heading").getByRole("link").innerText();
  await first.getByRole("button", { name: "Save for later" }).press("Space");
  await expect(page.getByText("1 reviewed", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Done for today" }).click();
  await expect(page.getByRole("button", { name: "Reopen edition" })).toBeVisible();
});

Then("the briefing is finished without an external click", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Reopen edition" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "opened" })).toHaveText(/^0 of \d+ opened$/);
  await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute("aria-pressed", "true");
});

Then("my saved pick is there and I can remove it", async ({ page }) => {
  await expect(page.getByRole("heading", { name: savedTitle })).toBeVisible();
  await page.getByRole("button", { name: /^Remove / }).click();
  await expect(page.getByRole("heading", { name: "Your library is empty" })).toBeVisible();
});

Given("I return after missing several editions", async ({ page }) => {
  await page.goto("archive/");
  const path = await page.locator("a.day").first().getAttribute("href");
  const latest = Date.parse(path?.split("/").at(-2) ?? "");
  const ago = (days: number) => new Date(latest - days * 86_400_000).toISOString().slice(0, 10);
  const picks = Array.from({ length: 15 }, (_, i) => ({
    id: "fixture-" + i, title: "Missed story " + i, url: "https://example.org/" + i,
    format: i === 0 ? "podcast" : "article", minutes: 20, brief: "Example takeaway",
    rank: Math.floor(i / 3) + 1, date: ago(i % 3 + 1),
  }));
  await page.evaluate(lastVisit => localStorage.setItem("daily-filter:reader", JSON.stringify({ lastVisit })), ago(4));
  await page.route("**/picks.json", route => route.fulfill({ json: picks }));
  await page.goto("./");
});

Then("I see a single catch-up with at most ten picks", async ({ page }) => {
  await page.locator("summary").filter({ hasText: "While you were away" }).click();
  await expect(page.getByRole("heading", { name: /^Missed story / })).toHaveCount(10);
});

When("I save a missed podcast and finish catching up", async ({ page }) => {
  await page.getByRole("listitem", { name: "Missed story 0" }).getByRole("button", { name: "Save for later" }).click();
  await page.getByRole("button", { name: "Done catching up" }).click();
});

Then("the catch-up stays dismissed and my podcast is in Library", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Done for today" })).toBeVisible();
  await expect(page.getByText(/While you were away/)).toHaveCount(0);
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page.getByRole("button", { name: "Podcasts 1" }).click();
  await expect(page.getByRole("heading", { name: "Missed story 0" })).toBeVisible();
  await page.getByRole("button", { name: /Videos/ }).click();
  await expect(page.getByRole("heading", { name: "No saved videos" })).toBeVisible();
});
