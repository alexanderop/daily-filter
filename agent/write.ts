/** Materialize one reviewed selection. Existing editions and items are never overwritten. */
import { readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { berlinNow } from "@lib/conferences";
import { normalizeUrl } from "@lib/links";
import { editionSchema, itemSchema, myPost, personSchema, topicSchema } from "@lib/schema";
import { youtubeId } from "@lib/videos";
import { tryCatch } from "@utils/tryCatch";
import { CONTENT_DIR, loadDir, markdown } from "./lib/content";
import { assembleEdition, collectionSchema, selectionSchema, type Collection, type Selection } from "./lib/edition";
import { youtubeMinutes } from "./lib/parse";

const cache = (file: string) => join(CONTENT_DIR, "..", ".cache", file);

async function videoMinutes(id: string) {
  const response = await fetch(`https://www.youtube.com/watch?v=${id}`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) return;
  const html = await response.text();
  return youtubeMinutes(html, id);
}

async function fillDurations(selection: Selection, scan: Collection) {
  const known = new Map(scan.candidates.map(item => [normalizeUrl(item.url), item.minutes]));
  await Promise.all([...selection.picks, ...selection.following].map(async item => {
    const id = youtubeId(item.url);
    if (!id || item.minutes || known.get(normalizeUrl(item.url))) return;
    const [, minutes] = await tryCatch(videoMinutes(id));
    if (minutes) item.minutes = minutes;
  }));
}

async function save(result: ReturnType<typeof assembleEdition>) {
  const { items, edition, note } = result;
  const files = items.map(({ id, data, body }) => ({
    path: join(CONTENT_DIR, "items", id + ".md"), content: markdown(data, body),
  }));
  files.push({ path: join(CONTENT_DIR, "editions", edition.date + ".md"), content: markdown(edition, note) });
  const created: string[] = [];
  for (const file of files) {
    const [error] = await tryCatch(writeFile(file.path, file.content, { flag: "wx" }));
    if (error) {
      await Promise.all(created.map(path => unlink(path)));
      throw error;
    }
    created.push(file.path);
  }
  console.log(`Wrote ${edition.date} with ${items.length} picks and ${edition.following.length} Following entries.`);
}

async function main() {
  const date = berlinNow().day;
  const [items, editions, people, topics] = await Promise.all([
    loadDir("items", itemSchema), loadDir("editions", editionSchema),
    loadDir("people", personSchema), loadDir("topics", topicSchema),
  ]);
  const problems = [items, editions, people, topics].flatMap(result => result.problems);
  if (problems.length) throw new Error(problems.join("\n"));
  if (editions.entries.some(entry => entry.id === date)) {
    console.log(`Edition ${date} already exists. Leaving it unchanged and rechecking the site.`);
    return;
  }
  const scan = collectionSchema.parse(JSON.parse(await readFile(cache("candidates.json"), "utf8")));
  const selection = selectionSchema.parse(JSON.parse(await readFile(cache(`selection-${date}.json`), "utf8")));
  const [, posts] = await tryCatch(readFile(cache("my-posts.json"), "utf8"));
  if (date !== berlinNow(new Date(scan.generatedAt)).day) throw new Error("Run agent:collect for today.");
  await fillDurations(selection, scan);
  const now = new Date();
  if (date !== berlinNow(now).day) throw new Error("Berlin date changed during preparation. Collect again.");
  await save(assembleEdition(selection, scan, {
    items: new Map(items.entries.map(entry => [entry.id, entry.data])),
    editions: editions.entries.map(entry => entry.data),
    people: new Set(people.entries.map(entry => entry.id)),
    topics: new Map(topics.entries.map(entry => [entry.id, entry.data])),
    posts: posts ? z.array(myPost).parse(JSON.parse(posts)) : [],
  }, now));
}

const [error] = await tryCatch(main());
if (error) {
  console.error(error.message);
  process.exitCode = 1;
}
