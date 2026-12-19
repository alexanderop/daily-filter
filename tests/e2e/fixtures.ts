import { expect } from "@playwright/test";
import { test as base, createBdd } from "playwright-bdd";

/** Every journey fails on a page error or a failed same-origin request. */
export const test = base.extend<{ runtimeHealth: void }>({
  runtimeHealth: [
    async ({ page, baseURL }, use) => {
      const failures: string[] = [];
      const origin = new URL(baseURL ?? "http://127.0.0.1").origin;
      page.on("pageerror", error => failures.push(error.message));
      page.on("response", response => {
        const sameOrigin = new URL(response.url()).origin === origin;
        if (sameOrigin && response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
      });
      await use();
      expect(failures).toEqual([]);
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);
