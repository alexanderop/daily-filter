import { normalizeUrl } from "./links";
import { tryCatchJson } from "@utils/tryCatch";
import { isMedia, itemFormatFor, MAX_ITEMS, MAX_WATCH_ITEMS, feedbackLine, type Edition, type FeedbackLine, type Item, type Rating } from "./schema";

export const editionItemIds = (edition: Pick<Edition, "sections">): string[] =>
  edition.sections.flatMap(section => section.items);

function limitProblems(ids: string[], items: EditionContext["items"]): string[] {
  const watch = ids.filter(id => {
    const item = items.get(id);
    return item && isMedia(itemFormatFor(item.url, item.format));
  }).length;
  const books = ids.filter(id => items.get(id)?.format === "book").length;
  return [
    ...(ids.length > MAX_ITEMS ? [`has ${ids.length} items; the limit is ${MAX_ITEMS}`] : []),
    ...(books > 1 ? ["has more than one book recommendation"] : []),
    ...(watch > MAX_WATCH_ITEMS ? [`has ${watch} talks, videos and podcasts; the limit is ${MAX_WATCH_ITEMS}`] : []),
  ];
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function bookProblems(item: Item, people: ReadonlySet<string>): string[] {
  return (item.book?.endorsements ?? []).flatMap(({ person, url }) => {
    if (!people.has(person)) return [`book recommender ${person} is not in people/`];
    if (host(url) === host(item.url)) return [`use an independent source for ${person}`];
    return [];
  });
}

export interface EditionContext {
  items: ReadonlyMap<string, Pick<Item, "url" | "date"> & Partial<Pick<Item, "format">>>;
  /** Ids of people and topics files. */
  follows: ReadonlySet<string>;
  /** Canonical links in earlier editions. */
  earlier: ReadonlySet<string>;
}

/**
Rules a single edition must meet. An empty list means it may be published.
*/
export function editionProblems(edition: Edition, context: EditionContext): string[] {
  const ids = editionItemIds(edition);
  const problems: string[] = [];
  problems.push(...limitProblems(ids, context.items));

  const seen = new Set<string>();
  const urls = new Map<string, string>();
  for (const id of ids) {
    const item = context.items.get(id);
    if (seen.has(id)) problems.push(`lists ${id} twice`);
    seen.add(id);
    if (!item) {
      problems.push(`lists ${id}, but content/items/${id}.md does not exist`);
      continue;
    }
    if (item.date !== edition.date) problems.push(`lists ${id}, which belongs to ${item.date}`);
    const key = normalizeUrl(item.url);
    if (urls.has(key) && urls.get(key) !== id) problems.push(`lists the same link as ${urls.get(key)} and ${id}`);
    urls.set(key, id);
    if (context.earlier.has(key)) problems.push(`repeats ${item.url} from an earlier edition`);
  }
  for (const entry of edition.following) {
    if (!context.follows.has(entry.ref)) problems.push(`follows ${entry.ref}, which is not in people/ or topics/`);
  }
  return problems;
}

/**
Problems for every edition, each checked against the editions before it.
*/
export function allEditionProblems(
  editions: Edition[],
  items: EditionContext["items"],
  follows: EditionContext["follows"]
): string[] {
  const earlier = new Set<string>();
  const problems: string[] = [];
  for (const edition of editions.toSorted((a, b) => a.date.localeCompare(b.date))) {
    problems.push(...editionProblems(edition, { items, follows, earlier }).map(p => `${edition.date} ${p}`));
    for (const id of editionItemIds(edition)) {
      const item = items.get(id);
      if (item) earlier.add(normalizeUrl(item.url));
    }
  }
  return problems;
}

export interface ParsedFeedback {
  lines: FeedbackLine[];
  invalid: number[];
}

/**
Parses feedback.jsonl. Blank lines are fine; other unreadable lines are
reported by line number so the build can refuse them.
*/
export function parseFeedback(text: string): ParsedFeedback {
  const lines: FeedbackLine[] = [];
  const invalid: number[] = [];
  for (const [index, raw] of text.split("\n").entries()) {
    if (!raw.trim()) continue;
    const [, json] = tryCatchJson<unknown>(raw);
    const parsed = feedbackLine.safeParse(json);
    if (parsed.success) lines.push(parsed.data);
    if (!parsed.success) invalid.push(index + 1);
  }
  return { lines, invalid };
}

/**
The rating that counts for each item: the last one written.
*/
export function latestRatings(lines: FeedbackLine[]): Map<string, Rating> {
  return new Map(lines.map(line => [line.item, line.rating]));
}

export interface Score {
  total: number;
  rated: number;
}

/** Sum and count of the scores given to these items; unrated items are left out. */
export function scoreOf(itemIds: Iterable<string>, ratings: ReadonlyMap<string, Rating>): Score {
  let total = 0;
  let rated = 0;
  for (const id of itemIds) {
    const value = ratings.get(id);
    if (value === undefined) continue;
    rated++;
    total += value;
  }
  return { total, rated };
}

/** Average score to one decimal, or null when nothing was rated. */
export const average = ({ total, rated }: Score): number | null =>
  rated ? Math.round((total / rated) * 10) / 10 : null;

/**
Monday of the ISO week that contains `date`, as YYYY-MM-DD.
*/
export function weekOf(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  const offset = (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - offset);
  return day.toISOString().slice(0, 10);
}

/**
Appends ratings to feedback.jsonl text, keeping what is already there byte for byte.
*/
export function appendFeedback(
  existing: string,
  entries: { item: string; rating: Rating }[],
  date: string,
  at: string
): string {
  const head = existing === "" || existing.endsWith("\n") ? existing : `${existing}\n`;
  const added = entries.map(entry => JSON.stringify({ date, item: entry.item, rating: entry.rating, at }));
  return `${head}${added.join("\n")}\n`;
}
