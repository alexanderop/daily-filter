import type { ProfileLinks } from "@lib/schema";

export const AVATAR_SIZE = 160;

/** Where to fetch a person's avatar from, best source first. */
export function avatarSources(links: ProfileLinks): string[] {
  const sources: string[] = [];
  if (links.github) sources.push(`https://github.com/${links.github}.png?size=${AVATAR_SIZE}`);
  if (links.bluesky)
    sources.push(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(links.bluesky)}`);
  return sources;
}

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** File extension for an image response, or null when it is not an image we keep. */
export const extensionFor = (contentType: string | null): string | null =>
  EXTENSIONS[(contentType ?? "").split(";")[0].trim().toLowerCase()] ?? null;
