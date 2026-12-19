import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";

export default defineConfig({
  // GitHub Pages: https://alexanderop.github.io/daily-filter/
  site: "https://alexanderop.github.io",
  base: "/daily-filter",
  output: "static",
  trailingSlash: "ignore",
  integrations: [vue()],
});
