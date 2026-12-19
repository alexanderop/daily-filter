import { z } from "zod";
import { podcastKey } from "./media";
import { youtubeId } from "./videos";
import { daysUntil, type EventEntry, groupConferences, inPersonEvents } from "./conferences";
import { isoDate, itemFormat, MAX_ITEMS, slug } from "./schema";

export const pickSchema = z.object({
  id: slug,
  date: isoDate,
  title: z.string(),
  url: z.url().refine(value => /^https?:/.test(value)),
  format: itemFormat,
  minutes: z.number(),
  brief: z.string(),
  rank: z.number().int().positive(),
});
export type PickSummary = z.infer<typeof pickSchema>;
/** Following entries can be saved without entering the ranked daily picks or catch-up. */
export type LibraryItem = Omit<PickSummary, "rank" | "minutes"> & { minutes?: number; anchor?: string };
export const libraryLabels = { article: "Articles", video: "Videos", podcast: "Podcasts", book: "Books" };
export type Shelf = keyof typeof libraryLabels;
export const shelf = (pick: LibraryItem): Shelf => pick.format === "talk" ? "video" : pick.format;

export const decisionSchema = z.enum(["saved", "known", "skip"]);
export type Decision = z.infer<typeof decisionSchema>;
export const readerSchema = z.object({
  decisions: z.record(z.union([slug, z.string().regex(/^(youtube:[\w-]{11}|podcast:https?:\/\/\S+)$/)]), decisionSchema).default({}),
  finished: z.array(isoDate).default([]),
  lastVisit: isoDate.optional(),
  missed: z.object({ after: isoDate, before: isoDate, ids: z.array(slug).max(MAX_ITEMS).optional() }).optional(),
  calls: z.record(z.string(), z.enum(["applied", "pass"])).default({}),
  dismissed: z.array(z.string()).default([]),
});
export type Reader = z.infer<typeof readerSchema>;

/** Keep an earlier Following save when the same recommendation later becomes a ranked pick. */
export function reconcileMediaSaves(reader: Reader, picks: Pick<PickSummary, "id" | "url">[]): Reader {
  if (!Object.keys(reader.decisions).some(id => id.includes(":"))) return reader;
  const decisions = { ...reader.decisions };
  let changed = false;
  for (const { id, url } of picks) {
    const keys = [podcastKey(url), `youtube:${youtubeId(url)}`];
    for (const key of keys) {
      if (decisions[key] !== "saved") continue;
      decisions[id] ??= "saved";
      delete decisions[key];
      changed = true;
    }
  }
  return changed ? { ...reader, decisions } : reader;
}

// Visit boundaries use edition dates. A stale page cannot advance the checkpoint.
export function visit(reader: Reader, latest: string): Reader {
  if (reader.lastVisit && reader.lastVisit >= latest) return reader;
  const from = reader.lastVisit;
  const gap = from && daysUntil(latest, from) > 1;
  return { ...reader, lastVisit: latest, missed: gap ? { after: from, before: latest } : reader.missed };
}

// The daily editor orders picks by priority. Take each day's first pick before second picks.
export function catchUp(picks: PickSummary[], reader: Reader, opened: Set<string>) {
  const range = reader.missed;
  if (!range) return [];
  // Keep the original ten stable on reload instead of filling each handled slot again.
  if (range.ids) {
    const byId = new Map(picks.map(pick => [pick.id, pick]));
    return range.ids.flatMap(id => byId.get(id) ?? []);
  }
  return picks.filter(pick =>
    pick.date > range.after && pick.date < range.before && !reader.finished.includes(pick.date)
    && !reader.decisions[pick.id] && !opened.has(pick.id)
  ).toSorted((a, b) => a.rank - b.rank || b.date.localeCompare(a.date)).slice(0, MAX_ITEMS);
}

export function callKey({ id, data }: EventEntry) {
  return `${id}:${data.start ?? data.cfp ?? data.cfpOpenAsOf}`;
}

export function upcomingCalls(events: EventEntry[], clock: { day: string; time: string }, attended: string[]) {
  const eligible = inPersonEvents(events, attended);
  return groupConferences(eligible, clock.day, clock.time).open
    .filter(({ data }) => data.cfp && daysUntil(data.cfp, clock.day) <= 3);
}

export function isLate(date: string, clock: { day: string; time: string }) {
  const age = daysUntil(clock.day, date);
  return age > 1 || (age === 1 && clock.time >= "06:00");
}
