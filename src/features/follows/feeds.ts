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
