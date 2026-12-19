/**
Downloads thumbnails of talks and videos to public/thumbs/<item id>.<ext>, so
editions load no images from YouTube: pnpm agent:thumbs
*/
import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { itemSchema } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { extensionFor } from "./lib/avatar";
import { CONTENT_DIR, loadDir } from "./lib/content";

const DIR = join(CONTENT_DIR, "..", "public", "thumbs");
const MAX_BYTES = 300_000;

const existing = new Set((await readdir(DIR)).map(file => file.replace(/\.\w+$/, "")));
const { entries } = await loadDir("items", itemSchema);
for (const item of entries) {
  const url = item.data.thumbnail;
  if (!url || existing.has(item.id)) continue;
  const [failed, response] = await tryCatch(fetch(url, { signal: AbortSignal.timeout(15_000) }));
  const ext = response?.ok ? extensionFor(response.headers.get("content-type")) : null;
  if (failed || !response || !ext) {
    console.log(`${item.id}: could not download ${url}`);
    continue;
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > MAX_BYTES) {
    console.log(`${item.id}: thumbnail is larger than ${MAX_BYTES / 1000} KB, skipped`);
    continue;
  }
  await writeFile(join(DIR, `${item.id}.${ext}`), bytes);
  console.log(`${item.id}: saved thumbnail (${Math.round(bytes.length / 1024)} KB)`);
}
