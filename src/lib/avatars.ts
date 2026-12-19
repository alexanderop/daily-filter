import { readdirSync } from "node:fs";
import { join } from "node:path";
import { tryCatchSync } from "@utils/tryCatch";
import { withBase } from "./paths";

/** Image files in public/<folder>, by id, read once per build. */
function imagesIn(folder: string): Map<string, string> {
  const dir = join(process.cwd(), "public", folder);
  const [, entries] = tryCatchSync(() => readdirSync(dir, { withFileTypes: true }));
  const names = (entries ?? []).flatMap(entry => (entry.isFile() && /\.(jpe?g|png|webp)$/.test(entry.name) ? [entry.name] : []));
  return new Map(names.map(name => [name.replace(/\.\w+$/, ""), withBase(`/${folder}/${name}`)]));
}

/** Avatars from pnpm people:avatars; a person without one gets initials. */
const avatars = imagesIn("avatars");
export const avatarFor = (id: string): string | null => avatars.get(id) ?? null;

/** Talk and video thumbnails from pnpm agent:thumbs. */
const thumbs = imagesIn("thumbs");
export const thumbFor = (id: string): string | null => thumbs.get(id) ?? null;

const covers = imagesIn("podcast-covers");
export const podcastCover = (id: string): string | null => covers.get(id) ?? null;
