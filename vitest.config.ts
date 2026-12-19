import { resolve } from "node:path";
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

/** Rules and parsers run in Node; pages are covered by the Playwright journeys. */
const NODE_TESTS = ["src/lib/**/*.test.ts", "agent/**/*.test.ts"];

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: "node", environment: "node", include: NODE_TESTS },
      },
    ],
  },
});
