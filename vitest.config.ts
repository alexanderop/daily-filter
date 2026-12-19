import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const root = import.meta.dirname;

const alias = {
  "@components": resolve(root, "src/components"),
  "@features": resolve(root, "src/features"),
  "@layouts": resolve(root, "src/layouts"),
  "@lib": resolve(root, "src/lib"),
  "@styles": resolve(root, "src/styles"),
  "@utils": resolve(root, "src/utils"),
};

/** Pure rules, parsers and server code run in Node. Everything else runs in Chromium. */
const NODE_TESTS = ["src/lib/**/*.test.ts", "agent/**/*.test.ts"];

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: "node", environment: "node", include: NODE_TESTS },
      },
      {
        plugins: [vue()],
        resolve: { alias },
        test: {
          name: "browser",
          include: ["src/**/*.test.ts"],
          exclude: NODE_TESTS,
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
            headless: true,
          },
        },
      },
    ],
  },
});
