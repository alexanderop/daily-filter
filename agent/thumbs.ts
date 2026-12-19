/**
Downloads thumbnails of talks and videos to public/thumbs/<item id>.<ext>, so
editions load no images from YouTube: pnpm agent:thumbs
*/
import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { thumbnailKey, youtubeId } from "@lib/videos";
import { editionSchema, itemSchema } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { extensionFor } from "./lib/avatar";
import { CONTENT_DIR, loadDir } from "./lib/content";

const DIR = join(CONTENT_DIR, "..", "public", "thumbs");
const MAX_BYTES = 300_000;

const existing = new Set((await readdir(DIR)).map(file => file.replace(/\.\w+$/, "")));
const { entries } = await loadDir("items", itemSchema);
const { entries: editions } = await loadDir("editions", editionSchema);
const thumbnails = new Map<string, string>();
for (const item of entries) {
  const id = youtubeId(item.data.url);
  if (item.data.thumbnail) thumbnails.set(item.id, item.data.thumbnail);
  else if (id) thumbnails.set(item.id, youtubeThumbnail(id));
}
for (const { data } of editions) {
  for (const { url } of data.following) {
    const id = url && youtubeId(url);
    if (id) thumbnails.set(thumbnailKey(id), youtubeThumbnail(id));
  }
}

function youtubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

for (const [id, url] of thumbnails) {
  if (existing.has(id)) continue;
  const [failed, response] = await tryCatch(fetch(url, { signal: AbortSignal.timeout(15_000) }));
  const ext = response?.ok ? extensionFor(response.headers.get("content-type")) : null;
  if (failed || !response || !ext) {
    console.log(`${id}: could not download ${url}`);
    continue;
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > MAX_BYTES) {
    console.log(`${id}: thumbnail is larger than ${MAX_BYTES / 1000} KB, skipped`);
    continue;
  }
  await writeFile(join(DIR, `${id}.${ext}`), bytes);
  console.log(`${id}: saved thumbnail (${Math.round(bytes.length / 1024)} KB)`);
}
