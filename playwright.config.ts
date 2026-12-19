import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

const testDir = defineBddConfig({
  features: "tests/e2e/*.feature",
  steps: ["tests/e2e/*.steps.ts", "tests/e2e/fixtures.ts"],
  outputDir: ".features-gen",
});
const serve = "node scripts/serve-dist.mjs --port 4398 --base /daily-filter";

export default defineConfig({
  testDir,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"]],
  // Paths in steps are relative ("archive/"), so they resolve under the base path.
  use: { baseURL: "http://127.0.0.1:4398/daily-filter/", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: process.env.SITE_E2E_SKIP_BUILD === "1" ? serve : `pnpm build && ${serve}`,
    url: "http://127.0.0.1:4398/daily-filter/",
    reuseExistingServer: false,
  },
});
