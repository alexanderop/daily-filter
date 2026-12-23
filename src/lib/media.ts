import { normalizeUrl } from "./links";
import type { Capture, Following, Item } from "./schema";
import { thumbnailKey, youtubeId } from "./videos";

export type MediaKind = "video" | "podcast";
type MediaItem = Pick<Item, "title" | "url" | "show" | "speaker" | "brief" | "minutes" | "tags" | "sources" | "format" | "topics">;

type MediaEdition = {
  date: string;
  sections: { items: { id: string; data: MediaItem }[] }[];
  following: Following[];
};

export type MediaEntry = {
  key: string;
  pickId?: string;
  captureId?: string;
  coverId?: string;
  date: string;
  title: string;
  url: string;
  source: string;
  speaker?: string;
  minutes?: number;
  brief?: string;
  tags: string[];
};

export const podcastKey = (link: string) => `podcast:${normalizeUrl(link)}`;

function mediaIdentity(kind: MediaKind, url: string, podcast: boolean, coverId?: string) {
  const id = youtubeId(url);
  if (kind === "podcast") {
    if (!podcast) return null;
    return { key: id ? `youtube:${id}` : podcastKey(url), coverId };
  }
  return id ? { key: `youtube:${id}`, coverId: thumbnailKey(id) } : null;
}

function followingEntry(kind: MediaKind, entry: Following, shows: Set<string>, names: Map<string, string>) {
  const { ref, url, text, brief, minutes, speaker, label } = entry;
  if (!url) return;
  const podcast = ["podcast", "episode"].includes(label) || (shows.has(ref) && ["talk", "video"].includes(label));
  const identity = mediaIdentity(kind, url, podcast, ref);
  if (!identity) return;
  return { ...identity, url, title: text, source: names.get(ref) ?? ref, tags: [], brief, minutes, speaker };
}

function pickEntry(kind: MediaKind, data: MediaItem, shows: Set<string>) {
  const topic = data.topics.find(ref => shows.has(ref));
  const identity = mediaIdentity(kind, data.url, data.format === "podcast", topic);
  if (!identity) return;
  const { title, url, speaker, minutes, brief, tags } = data;
  return { ...identity, title, url, speaker, minutes, brief, tags, source: data.show ?? data.sources[0].name };
}

/** Editions arrive newest first. A full pick takes precedence over a mention in Following. */
export function mediaArchive(kind: MediaKind, editions: MediaEdition[], names: Map<string, string>, shows: Set<string>) {
  const entries = new Map<string, MediaEntry>();
  for (const { date, sections, following } of editions) {
    for (const { id, data } of sections.flatMap(section => section.items)) {
      const pick = pickEntry(kind, data, shows);
      if (!pick || entries.get(pick.key)?.pickId) continue;
      entries.set(pick.key, { ...pick, pickId: id, date });
    }
    for (const entry of following) {
      const mention = followingEntry(kind, entry, shows, names);
      if (mention && !entries.has(mention.key)) entries.set(mention.key, { ...mention, date });
    }
  }
  return [...entries.values()].toSorted((a, b) => b.date.localeCompare(a.date));
}

/** New manually collected media is already permanently saved. Keep existing
 * edition entries and their local-save ids intact when the URLs coincide. */
export function includeCapturedMedia(kind: MediaKind, entries: MediaEntry[], captures: { id: string; data: Capture }[], shows: Set<string>) {
  const merged = new Map(entries.map(entry => [entry.key, entry]));
  for (const { id, data } of captures) {
    const identity = mediaIdentity(kind, data.url, data.format === "podcast", data.topics.find(ref => shows.has(ref)));
    if (!identity || merged.has(identity.key)) continue;
    merged.set(identity.key, {
      ...identity, captureId: id, date: data.date, title: data.title, url: data.url, source: data.source,
      speaker: data.author, minutes: data.minutes, brief: data.brief, tags: data.tags,
    });
  }
  return [...merged.values()].toSorted((a, b) => b.date.localeCompare(a.date));
}

export const mediaSaveId = (entry: MediaEntry) => entry.pickId ?? entry.key;
export const mediaPath = (entry: MediaEntry) => entry.captureId ? `/library/#capture-${entry.captureId}` : `/editions/${entry.date}/#${entry.pickId ?? "following-title"}`;
