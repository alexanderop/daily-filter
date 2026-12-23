import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getCollection, type CollectionEntry } from "astro:content";
import { tryCatch } from "@utils/tryCatch";
import { allEditionProblems, bookProblems, latestRatings, parseFeedback, editionItemIds, scoreOf, type Score } from "./rules";
import { includeCapturedMedia, mediaArchive, type MediaKind } from "./media";
import { captureProblems, knowledgeArchive } from "./knowledge";
import { isMedia, type Rating } from "./schema";

export type CaptureEntry = CollectionEntry<"captures">;
export type ItemEntry = CollectionEntry<"items">;
export type PersonEntry = CollectionEntry<"people">;
export type TopicEntry = CollectionEntry<"topics">;

export interface EditionView {
  date: string;
  scanned: number;
  sourceCount: number;
  /** Reading time of articles. */
  minutes: number;
  /** Running time of talks, videos and podcasts. */
  watchMinutes: number;
  itemCount: number;
  sections: { title: string; items: ItemEntry[] }[];
  following: CollectionEntry<"editions">["data"]["following"];
  score: Score;
  entry: CollectionEntry<"editions">;
}

export interface Site {
  /** Newest first. */
  editions: EditionView[];
  items: Map<string, ItemEntry>;
  captures: CaptureEntry[];
  people: PersonEntry[];
  topics: TopicEntry[];
  ratings: Map<string, Rating>;
}

const FEEDBACK_FILE = join(process.cwd(), "content", "feedback.jsonl");

async function readRatings(): Promise<Map<string, Rating>> {
  const [missing, text] = await tryCatch(readFile(FEEDBACK_FILE, "utf8"));
  if (missing) return new Map();
  const { lines, invalid } = parseFeedback(text);
  if (invalid.length) throw new Error(`content/feedback.jsonl has unreadable lines: ${invalid.join(", ")}`);
  return latestRatings(lines);
}

async function load(): Promise<Site> {
  const [editionEntries, itemEntries, people, topics, ratings, captures] = await Promise.all([
    getCollection("editions"),
    getCollection("items"),
    getCollection("people"),
    getCollection("topics"),
    readRatings(),
    getCollection("captures"),
  ]);
  const items = new Map(itemEntries.map(entry => [entry.id, entry]));
  const itemData = new Map(itemEntries.map(entry => [entry.id, entry.data]));
  const follows = new Set([...people, ...topics].map(entry => entry.id));

  const problems = allEditionProblems(
    editionEntries.map(entry => entry.data),
    itemData,
    follows
  );
  const peopleIds = new Set(people.map(person => person.id));
  for (const entry of itemEntries) {
    problems.push(...bookProblems(entry.data, peopleIds).map(problem => `items/${entry.id}: ${problem}`));
    if (entry.data.person && !follows.has(entry.data.person))
      problems.push(`item ${entry.id} names person ${entry.data.person}, which has no file`);
  }
  problems.push(...captureProblems(captures, peopleIds, new Set(topics.map(topic => topic.id))));
  if (problems.length) throw new Error(`Content problems:\n${problems.join("\n")}`);

  const editions = editionEntries
    .map(entry => toView(entry, items, ratings))
    .toSorted((a, b) => b.date.localeCompare(a.date));
  return { editions, items, captures, people: people.toSorted(byActivity), topics: topics.toSorted(byActivity), ratings };
}

function toView(
  entry: CollectionEntry<"editions">,
  items: Map<string, ItemEntry>,
  ratings: Map<string, Rating>
): EditionView {
  const sections = entry.data.sections.map(section => ({
    title: section.title,
    items: section.items.flatMap(id => items.get(id) ?? []),
  }));
  const all = sections.flatMap(section => section.items);
  return {
    date: entry.data.date,
    scanned: entry.data.scanned,
    sourceCount: entry.data.sourceCount,
    minutes: all.filter(item => !isMedia(item.data.format)).reduce((sum, item) => sum + item.data.minutes, 0),
    watchMinutes: all.filter(item => isMedia(item.data.format)).reduce((sum, item) => sum + item.data.minutes, 0),
    itemCount: all.length,
    sections,
    following: entry.data.following,
    score: scoreOf(editionItemIds(entry.data), ratings),
    entry,
  };
}

const newest = (entry: { data: { activity: { date: string }[] } }) =>
  entry.data.activity.reduce((latest, item) => (item.date > latest ? item.date : latest), "");

/** Most recently active first, so the People page answers "who did something?". */
const byActivity = <T extends { data: { name: string; activity: { date: string }[] } }>(a: T, b: T) =>
  newest(b).localeCompare(newest(a)) || a.data.name.localeCompare(b.data.name);

let cached: Promise<Site> | undefined;

/**
Everything the pages render, validated once per build. Broken references or
an 11th item stop the build instead of shipping.
*/
export function loadSite(): Promise<Site> {
  cached ??= load();
  return cached;
}

export const formatDay = (date: string, style: "long" | "short" = "long"): string =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: style,
    day: "numeric",
    month: style === "long" ? "long" : "short",
    ...(style === "short" && { year: "numeric" }),
  }).format(new Date(`${date}T00:00:00Z`));

export const domainOf = (url: string): string => new URL(url).hostname.replace(/^www\./, "");

export async function loadMedia(kind: MediaKind) {
  const { editions, people, topics, captures } = await loadSite();
  const names = new Map([...people, ...topics].map(entry => [entry.id, entry.data.name]));
  const shows = new Set(topics.filter(topic => topic.data.kind === "podcast").map(topic => topic.id));
  return includeCapturedMedia(kind, mediaArchive(kind, editions, names, shows), captures, shows);
}

export async function loadKnowledge() {
  const { items, captures } = await loadSite();
  return knowledgeArchive([...items.values()], captures);
}
