import { expect } from "@playwright/test";
import { Then, When } from "./fixtures";

When("I filter podcasts by show and guest", async ({ page }) => {
  await page.getByRole("combobox", { name: "Filter by show" }).selectOption("The Changelog");
  await expect(page.getByRole("heading", { name: /State of Agent Engineering/ })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Cooking for other cooks" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search podcasts" }).fill("Dan Robinson");
  await expect(page.getByRole("heading", { name: "Cooking for other cooks" })).toHaveCount(0);
});

Then("I can save the Changelog interview from Following", async ({ page }) => {
  const episode = page.getByRole("listitem").filter({ hasText: "Let Detail sweat the details" });
  await expect(episode.getByRole("link", { name: /Let Detail/ })).toHaveAttribute("href", "https://changelog.com/podcast/695");
  await episode.getByRole("button", { name: "Save for later" }).press("Space");
  await expect(episode.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
});

Then("the saved episode links back to Following", async ({ page }) => {
  await page.getByRole("button", { name: "Podcasts 1" }).click();
  await expect(page.getByRole("heading", { name: /Let Detail/ })).toBeVisible();
  await page.getByRole("link", { name: /From 15 Dec/ }).click();
  await expect(page).toHaveURL(/editions\/2026-12-15\/#following-title$/);
  await expect(page.getByRole("link", { name: /Let Detail/ })).toBeInViewport();
});
