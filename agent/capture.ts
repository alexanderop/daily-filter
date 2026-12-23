import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { normalizeUrl } from "@lib/links";
import { captureSchema, personSchema, topicSchema } from "@lib/schema";
import { captureProblems } from "@lib/knowledge";
import { CONTENT_DIR, loadDir, markdown } from "./lib/content";

const file = process.argv[2];
if (!file) throw new Error("Usage: pnpm capture <verified-capture.json>");
const data = captureSchema.parse(JSON.parse(await readFile(file, "utf8")));
const [existing, people, topics] = await Promise.all([
  loadDir("captures", captureSchema), loadDir("people", personSchema), loadDir("topics", topicSchema),
]);
const problems = [existing, people, topics].flatMap(result => result.problems);
if (problems.length) throw new Error(problems.join("\n"));
const canonical = normalizeUrl(data.url);
const saved = existing.entries.find(entry => normalizeUrl(entry.data.url) === canonical);
if (saved) {
  console.log(`Already collected: /library/#capture-${saved.id}`);
} else {
  const stem = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "") || "link";
  const hash = createHash("sha256").update(canonical).digest("hex").slice(0, 10);
  const id = `${stem}-${hash}`;
  const errors = captureProblems([{ id, data }], new Set(people.entries.map(entry => entry.id)), new Set(topics.entries.map(entry => entry.id)));
  if (errors.length) throw new Error(errors.join("\n"));
  await mkdir(join(CONTENT_DIR, "captures"), { recursive: true });
  await writeFile(join(CONTENT_DIR, "captures", id + ".md"), markdown(data, ""), { flag: "wx" });
  console.log(`Collected: /library/#capture-${id}`);
}
