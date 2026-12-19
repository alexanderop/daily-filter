import type { Conference } from "./schema";

export interface ConferenceGroups<T> {
  /** Call for papers still open, closing soonest first. */
  cfpOpen: T[];
  /** Not over yet, soonest first. */
  upcoming: T[];
  /** No dates announced. */
  undated: T[];
  /** Already over, most recent first. */
  past: T[];
}

/** Splits conferences relative to `today` (YYYY-MM-DD). */
export function groupConferences<T extends { data: Conference }>(list: T[], today: string): ConferenceGroups<T> {
  const lastDay = (c: Conference) => c.end ?? c.start ?? "";
  const byStart = (a: T, b: T) => (a.data.start ?? "").localeCompare(b.data.start ?? "") || a.data.name.localeCompare(b.data.name);
  return {
    cfpOpen: list
      .filter(c => c.data.cfp && c.data.cfp >= today && lastDay(c.data) >= today)
      .toSorted((a, b) => (a.data.cfp ?? "").localeCompare(b.data.cfp ?? "")),
    upcoming: list.filter(c => c.data.start && lastDay(c.data) >= today).toSorted(byStart),
    undated: list.filter(c => !c.data.start).toSorted((a, b) => a.data.name.localeCompare(b.data.name)),
    past: list.filter(c => c.data.start && lastDay(c.data) < today).toSorted((a, b) => byStart(b, a)),
  };
}

/** "12 Apr 2027" or "21–25 May 2027" or "30 Dec 2026 – 2 Jan 2027". */
const day = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));

export function dateRange(start: string, end = start): string {
  if (start === end) return day(start, { day: "numeric", month: "short", year: "numeric" });
  if (start.slice(0, 7) === end.slice(0, 7))
    return `${day(start, { day: "numeric" })}–${day(end, { day: "numeric", month: "short", year: "numeric" })}`;
  return `${day(start, { day: "numeric", month: "short" })} – ${day(end, { day: "numeric", month: "short", year: "numeric" })}`;
}

/** Whole days from `today` until `date`. */
export const daysUntil = (date: string, today: string): number =>
  Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
