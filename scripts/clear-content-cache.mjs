// Astro reuses parsed content when a file is unchanged, even after the schema
// in src/lib/schema.ts changes, which leaves new fields undefined. The site is
// small, so every build parses content from scratch.
import { rmSync } from "node:fs";

for (const file of [".astro/data-store.json", "node_modules/.astro/data-store.json"]) rmSync(file, { force: true });
