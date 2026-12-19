import { expect } from "@playwright/test";
import { Then, When } from "./fixtures";

Then("I can find a past talk by speaker and open its original edition", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search videos" });
  await search.fill("Jakub Hojsan");
  const talk = page.getByRole("listitem").filter({ hasText: "Build a Personal Agent with Exa Search" });
  await expect(talk.getByRole("link", { name: /Build a Personal Agent/ })).toHaveAttribute("href", /youtube.com\/watch/);
  await expect(page.getByRole("heading", { name: /Scaling Warp/ })).toHaveCount(0);
  await search.press("Escape");
  await expect(page.getByRole("heading", { name: /Scaling Warp/ })).toBeVisible();
  await talk.getByRole("link", { name: /17 Dec 2026/ }).click();
  await expect(page).toHaveURL(/editions\/2026-12-17\/#exa-personal-agent$/);
  await expect(page.getByRole("heading", { name: /Build a Personal Agent/ })).toBeInViewport();
});

When("I save the Kody Gardens trailer from Following", async ({ page }) => {
  await page.getByRole("combobox", { name: "Sort videos" }).selectOption("shortest");
  const trailer = page.getByRole("listitem").filter({ hasText: "Kody Gardens" });
  await expect(trailer.getByRole("link", { name: /Kody Gardens/ })).toHaveAttribute("href", /youtu\.be\//);
  await trailer.getByRole("button", { name: "Save for later" }).press("Space");
  await expect(trailer.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
});

Then("the trailer is in my saved videos", async ({ page }) => {
  await page.getByRole("button", { name: "Videos 1" }).click();
  await expect(page.getByRole("heading", { name: /Kody Gardens/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /From 19 Dec/ })).toHaveAttribute("href", /#following-title$/);
});
