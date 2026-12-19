import { expect } from "@playwright/test";
import { Given, Then, When } from "./fixtures";

const progress = (page: import("@playwright/test").Page) => page.getByRole("status").filter({ hasText: "opened" });

Given("I open today's edition", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("[data-item-row]").first()).toBeVisible();
});

Given("I open today's edition as a reader", async ({ page }) => {
  await page.goto("./");
  // The read-progress island renders once hydration is done.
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
  // The avatar may show initials; the name is the last part of the link.
  const name = (await who.locator(":scope > span:not(.avatar)").innerText()).trim();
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

When("I mark a conference as attended", async ({ page }) => {
  await page.getByRole("searchbox").fill("DDD Europe");
  await page.getByRole("button", { name: "Attended DDD Europe before" }).press("Space");
});

Then("my attendance mark is still selected", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Attended DDD Europe before" })).toHaveAttribute("aria-pressed", "true");
});

Then("I can filter to previous appearances and undo my mark", async ({ page }) => {
  await page.getByRole("button", { name: /Been there/ }).click();
  await page.getByRole("searchbox").fill("DWX");
  await page.getByText("Spoke here in 2026").click();
  await expect(page.getByRole("link", { name: "Automating Web Development with Claude Code" })).toBeVisible();
  await page.getByRole("searchbox").fill("DDD Europe");
  await page.getByRole("button", { name: "Attended DDD Europe before" }).click();
  await expect(page.getByRole("heading", { name: "No matching events" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("button", { name: "Attended DDD Europe before" })).toHaveAttribute("aria-pressed", "false");
});

Given("I visit the conference list on the day a call closes", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-10T22:00:00Z"));
  await page.goto("conferences/");
  await page.getByRole("button", { name: /^Open / }).click();
  await page.getByRole("button", { name: /Been there/ }).click();
});

Then("I see a same-day application link", async ({ page }) => {
  await expect(page.getByText("Closes today").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Apply to DWX Developer World" })).toHaveAttribute("href", "https://sessionize.com/dwx-2027/");
  await expect(page.getByRole("link", { name: "Apply to DDD Europe" })).toHaveCount(0);
});

When("Berlin reaches the next day", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-10T23:01:00Z"));
  await page.reload();
  await page.getByRole("button", { name: /^Closed / }).click();
});

Then("that conference is closed without an application link", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /DWX Developer World/ })).toBeVisible();
  await expect(page.getByText("Closed 10 Jan 2027").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /^Apply to/ })).toHaveCount(0);
});

Given("I look for open calls in Oslo on a phone", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-19T11:00:00Z"));
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("conferences/");
  await page.getByRole("button", { name: /^Open / }).click();
  await page.getByRole("searchbox").fill("NDC Oslo");
});

Then("the Oslo card still warns about conferences outside my filters", async ({ page }) => {
  const card = page.getByRole("listitem", { name: "NDC Oslo" });
  await expect(card).toContainText("3–4 Jun 2027 · Craft Conference, DDD Europe");
  await expect(card).not.toContainText("AI & Copilot Summit");
  await expect(page.getByRole("heading", { name: "Craft Conference" })).toHaveCount(0);
});

When("I expand the date overlaps and reload", async ({ page }) => {
  await page.locator("summary").filter({ hasText: "Date overlaps" }).press("Enter");
  await expect(page.getByRole("heading", { name: "3–4 Jun 2027" })).toBeVisible();
  await expect(page).toHaveURL(/overlaps=1/);
  await page.reload();
});

Then("I can jump from the shared dates to the Oslo card", async ({ page }) => {
  await expect(page.getByRole("button", { name: /^Open / })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "3–4 Jun 2027" })).toBeVisible();
  await page.getByRole("link", { name: "NDC Oslo", exact: true }).first().click();
  await expect(page).toHaveURL(/#event-ndc-oslo$/);
  await expect(page.getByRole("heading", { name: "NDC Oslo" })).toBeInViewport();
});

Given("I compare a conference with a meetup on the same day", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-19T11:00:00Z"));
  await page.goto("conferences/?overlaps=1");
  await expect(page.getByRole("heading", { name: "18 Aug 2027", exact: true })).toBeVisible();
  await expect(page.getByRole("listitem", { name: "RenderATL" })).toContainText("Michigan .NET Users Group");
});

When("I mark that meetup as attended", async ({ page }) => {
  await page.getByRole("button", { name: "Attended Michigan .NET Users Group before" }).click();
});

Then("the meetup disappears from the list and the shared dates", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Undo last mark" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Michigan .NET Users Group" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "18 Aug 2027", exact: true })).toHaveCount(0);
  await expect(page.getByRole("listitem", { name: "RenderATL" })).not.toContainText("Michigan .NET Users Group");
});

When("I undo my meetup attendance", async ({ page }) => {
  await page.getByRole("button", { name: "Undo last mark" }).press("Space");
  await expect(page.getByRole("heading", { name: "Michigan .NET Users Group" })).toBeVisible();
});

Then("the shared date returns", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "18 Aug 2027", exact: true })).toBeVisible();
  await expect(page.getByRole("listitem", { name: "RenderATL" })).toContainText("Michigan .NET Users Group");
});

const excludedEvents = /AI & Copilot Summit|Frontend Nation|Munich TypeScript Meetup|ViteConf/i;

Then("online events and previous meetups are absent from the conference page", async ({ page }) => {
  const search = page.getByRole("searchbox");
  await expect(search).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText(excludedEvents);
  await expect(page.getByRole("heading", { name: "JSNation", exact: true })).toBeVisible();
  await search.fill("Munich TypeScript Meetup");
  await expect(page.getByRole("heading", { name: "No matching events" })).toBeVisible();
  await search.press("Escape");
});

Then("Been there keeps previous in-person conferences", async ({ page }) => {
  await page.getByRole("button", { name: /Been there/ }).click();
  await expect(page.getByRole("heading", { name: "Vue.js Amsterdam" })).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText(excludedEvents);
});

Then("the public Markdown omits online events and previous meetups", async ({ page }) => {
  await page.getByRole("link", { name: "Conference list in Markdown" }).click();
  await expect(page.locator("body")).toContainText("Vue.js Amsterdam");
  await expect(page.locator("body")).not.toContainText(excludedEvents);
});

Given("I look for open calls in the USA on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.clock.setFixedTime(new Date("2026-12-19T11:00:00Z"));
  await page.goto("conferences/");
  await page.getByRole("button", { name: /^Open / }).click();
  await page.getByRole("button", { name: /^USA / }).press("Space");
  await expect(page).toHaveURL(/region=usa/);
});

Then("the USA filter still limits results and recordings", async ({ page }) => {
  await expect(page.getByRole("button", { name: /^USA / })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /^Open / })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "RenderATL" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "NDC Oslo" })).toHaveCount(0);
  const recordings = page.getByRole("region", { name: "Latest recorded talks" });
  await expect(recordings.getByRole("link", { name: "AI Engineer", exact: true })).toBeVisible();
  await expect(recordings.getByRole("link", { name: "Vue.js Amsterdam", exact: true })).toHaveCount(0);
});

When("I switch to Europe", async ({ page }) => {
  await page.getByRole("button", { name: /^Europe / }).click();
});

Then("I see European open calls without US meetups in the overlaps", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "NDC Oslo" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "RenderATL" })).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText("Michigan .NET Users Group");
  await expect(page.getByRole("heading", { name: "Calls to check" })).toHaveCount(0);
});

Then("I can clear the region together with the other filters", async ({ page }) => {
  await page.getByRole("button", { name: /Been there/ }).click();
  await page.getByRole("searchbox").fill("RenderATL");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("button", { name: /^All regions / })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "RenderATL" })).toBeVisible();
  await expect(page).toHaveURL(/\/conferences\/$/);
});
