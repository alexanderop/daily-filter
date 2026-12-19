import type { Activity, Feed } from "@lib/schema";

const RSS_LABELS: [RegExp, string][] = [
  [/github\.com\/.+\/releases\.atom$/, "GitHub releases"],
  [/youtube\.com\/feeds\//, "YouTube"],
];

export function feedLabel(feed: Feed): string {
  if (feed.kind === "bluesky") return "Bluesky";
  if (feed.kind === "reddit") return `r/${feed.subreddit}`;
  if (feed.kind === "hn-search") return "HN mentions";
  return RSS_LABELS.find(([pattern]) => pattern.test(feed.url))?.[1] ?? "RSS";
}

const QUIET_DAYS = 21;

/**
True when the newest activity is three weeks or more before `today`.
Someone with no activity at all is new, not quiet.
*/
export function isQuiet(activity: Pick<Activity, "date">[], today: string): boolean {
  const newest = activity.map(entry => entry.date).toSorted().at(-1);
  if (!newest) return false;
  const days = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${newest}T00:00:00Z`)) / 86_400_000;
  return days >= QUIET_DAYS;
}

export interface Activeness {
  /** Days since the newest activity, or null when there is none. */
  days: number | null;
  label: string;
  recent: boolean;
}

const RECENT_DAYS = 7;

/** "Active today", "Active 3 days ago", "Quiet for 4 weeks", relative to `today`. */
export function activeness(activity: Pick<Activity, "date">[], today: string): Activeness {
  const newest = activity.map(entry => entry.date).toSorted().at(-1);
  if (!newest) return { days: null, label: "No activity yet", recent: false };
  const days = Math.max(0, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${newest}T00:00:00Z`)) / 86_400_000));
  if (days >= QUIET_DAYS) return { days, label: `Quiet for ${Math.floor(days / 7)} weeks`, recent: false };
  const label = days === 0 ? "Active today" : `Active ${days === 1 ? "yesterday" : `${days} days ago`}`;
  return { days, label, recent: days <= RECENT_DAYS };
}
