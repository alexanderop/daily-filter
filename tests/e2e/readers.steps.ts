import { expect } from "@playwright/test";
import { Given, Then, When } from "./fixtures";

const progress = (page: import("@playwright/test").Page) => page.getByRole("status").filter({ hasText: "opened" });

Given("I open today's edition", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("[data-item-row]").first()).toBeVisible();
});

Given("I open today's edition as a reader", async ({ page }) => {
  await page.goto("./");
  // Islands are hydrated once read progress renders; a reader has no token by then.
  await expect(progress(page)).toBeVisible();
});

Given("I open today's edition on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("./");
});

Then("I see at most 10 items and an end-of-edition message", async ({ page }) => {
  const items = page.locator("[data-item-row]");
  await expect(items.first()).toBeVisible();
  expect(await items.count()).toBeLessThanOrEqual(10);
  await expect(page.getByText("That's it for today.")).toBeVisible();
});

Then("no rating controls are shown to readers", async ({ page }) => {
  await expect(page.getByRole("button", { name: /^Rate / })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save to GitHub" })).toHaveCount(0);
});

When("I open the first item", async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.fulfill({ body: "external" }));
  const total = await page.locator("[data-item-row]").count();
  await expect(progress(page)).toHaveText(`0 of ${total} opened`);
  await page.locator("[data-item-link]").first().click({ modifiers: ["ControlOrMeta"] });
  await expect(progress(page)).toHaveText(`1 of ${total} opened`);
});

When("I reload the page", async ({ page }) => {
  await page.reload();
});

Then("the edition shows the first item as opened", async ({ page }) => {
  const total = await page.locator("[data-item-row]").count();
  await expect(progress(page)).toHaveText(`1 of ${total} opened`);
  await expect(page.locator("[data-item-row]").first()).toHaveAttribute("data-read", "");
});

When("I follow the first entry in Following since yesterday", async ({ page }) => {
  const following = page.getByRole("region", { name: "Following since yesterday" });
  const who = following.locator("a.who").first();
  const name = (await who.innerText()).trim();
  await who.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
});

Then("I land on that person or topic's page", async ({ page }) => {
  await expect(page).toHaveURL(/\/daily-filter\/(people|topics)\/[a-z0-9-]+\/$/);
  await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
});

When("I open the archive from the main navigation", async ({ page }) => {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Archive" }).click();
});

Then("the newest archive entry opens an edition with items", async ({ page }) => {
  await page.locator("a.day").first().click();
  await expect(page).toHaveURL(/\/daily-filter\/editions\/\d{4}-\d{2}-\d{2}\/$/);
  await expect(page.locator("[data-item-row]").first()).toBeVisible();
});

When("I open {string} from the main navigation", async ({ page }, label: string) => {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: label }).click();
});

Then("I see the agent's taste file", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The agent's taste");
  await expect(page.getByRole("heading", { name: "Show more of" })).toBeVisible();
});

Then("the page does not scroll sideways", async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

let markdownPath = "";
let itemCount = 0;

When("I fetch the Markdown version the page advertises", async ({ page }) => {
  itemCount = await page.locator("[data-item-row]").count();
  markdownPath = (await page.locator('link[type="text/markdown"]').getAttribute("href")) ?? "";
  expect(markdownPath).toMatch(/^\/daily-filter\/editions\/\d{4}-\d{2}-\d{2}\.md$/);
  const response = await page.goto(markdownPath);
  expect(response?.headers()["content-type"]).toContain("text/markdown");
});

Then("it lists the same number of items with their sources", async ({ page }) => {
  const text = await page.locator("body").innerText();
  expect(text).toMatch(/^# daily\.filter — \d{4}-\d{2}-\d{2}/);
  expect(text.match(/^\d+\. \[/gm)).toHaveLength(itemCount);
  expect(text.match(/^ {3}- Sources: /gm)).toHaveLength(itemCount);
});

Then("llms.txt links to it", async ({ page }) => {
  await page.goto("llms.txt");
  await expect(page.locator("body")).toContainText(`https://alexanderop.github.io${markdownPath}`);
});
