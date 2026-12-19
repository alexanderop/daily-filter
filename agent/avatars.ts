/**
Downloads each person's avatar to public/avatars/<id>.<ext>, so the site never
loads images from other hosts. Run after adding a person: pnpm people:avatars
(--force refreshes existing ones).
*/
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { personSchema } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { avatarSources, extensionFor } from "./lib/avatar";
import { CONTENT_DIR, loadDir } from "./lib/content";

const DIR = join(CONTENT_DIR, "..", "public", "avatars");
const MAX_BYTES = 200_000;
const force = process.argv.includes("--force");

async function download(url: string): Promise<{ bytes: Uint8Array; ext: string } | null> {
  const [failed, response] = await tryCatch(fetch(url, { signal: AbortSignal.timeout(15_000) }));
  if (failed || !response.ok) return null;
  const ext = extensionFor(response.headers.get("content-type"));
  if (ext) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes.length <= MAX_BYTES ? { bytes, ext } : null;
  }
  // A Bluesky profile answers with JSON that names the avatar URL.
  const [, body] = await tryCatch<unknown>(response.json());
  const avatar = z.object({ avatar: z.url() }).safeParse(body);
  return avatar.success ? download(avatar.data.avatar) : null;
}

await mkdir(DIR, { recursive: true });
const existing = new Set((await readdir(DIR)).map(file => file.replace(/\.\w+$/, "")));
const { entries } = await loadDir("people", personSchema);
for (const person of entries) {
  if (existing.has(person.id) && !force) continue;
  let saved = false;
  for (const source of avatarSources(person.data.links)) {
    const image = await download(source);
    if (!image) continue;
    await writeFile(join(DIR, `${person.id}.${image.ext}`), image.bytes);
    console.log(`${person.id}: saved ${image.ext} (${Math.round(image.bytes.length / 1024)} KB)`);
    saved = true;
    break;
  }
  if (!saved) console.log(`${person.id}: no avatar found; the site shows initials`);
}
