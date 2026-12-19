import type { ProfileLinks } from "./schema";

const YOUTUBE_CHANNEL_ID = /^UC[\w-]{22}$/;

/** Visible profile links in a fixed order, as label and URL. */
export function profileLinks(links: ProfileLinks): { label: string; url: string }[] {
  const out: { label: string; url: string }[] = [];
  if (links.website) out.push({ label: new URL(links.website).hostname.replace(/^www\./, ""), url: links.website });
  if (links.github) out.push({ label: "GitHub", url: `https://github.com/${links.github}` });
  if (links.bluesky) out.push({ label: "Bluesky", url: `https://bsky.app/profile/${links.bluesky}` });
  if (links.youtube)
    out.push({
      label: "YouTube",
      url: YOUTUBE_CHANNEL_ID.test(links.youtube)
        ? `https://www.youtube.com/channel/${links.youtube}`
        : `https://www.youtube.com/@${links.youtube}`,
    });
  if (links.x) out.push({ label: "X", url: `https://x.com/${links.x}` });
  return out;
}
