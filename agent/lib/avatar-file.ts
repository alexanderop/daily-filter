import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { ProfileLinks } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { avatarSources, extensionFor } from "./avatar";
import { CONTENT_DIR } from "./content";

export const AVATAR_DIR = join(CONTENT_DIR, "..", "public", "avatars");
const MAX_BYTES = 200_000;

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

export async function hasAvatar(id: string): Promise<boolean> {
  const [, files] = await tryCatch(readdir(AVATAR_DIR));
  return (files ?? []).some(file => file.replace(/\.\w+$/, "") === id);
}

/** Saves public/avatars/<id>.<ext>. Returns a line for the log. */
export async function saveAvatar(id: string, links: ProfileLinks): Promise<string> {
  await mkdir(AVATAR_DIR, { recursive: true });
  for (const source of avatarSources(links)) {
    const image = await download(source);
    if (!image) continue;
    await writeFile(join(AVATAR_DIR, `${id}.${image.ext}`), image.bytes);
    return `${id}: saved avatar (${Math.round(image.bytes.length / 1024)} KB)`;
  }
  return `${id}: no avatar found; the site shows initials`;
}
