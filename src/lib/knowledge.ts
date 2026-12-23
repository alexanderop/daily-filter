import { normalizeUrl } from "./links";
import type { Capture, Item, ItemFormat } from "./schema";

type DailyRecord = { id: string; data: Item; body?: string };
type CaptureRecord = { id: string; data: Capture };
export type KnowledgeEntry = {
  id: string;
  url: string;
  title: string;
  date: string;
  format: ItemFormat;
  source: string;
  author?: string;
  minutes?: number;
  brief: string;
  summary: string;
  tags: string[];
  topics: string[];
  person?: string;
  captureId?: string;
  edition?: { date: string; item: string };
};

const unique = (values: string[]) => [...new Set(values)];

function dailyEntry({ id, data, body }: DailyRecord): KnowledgeEntry {
  return {
    id: "pick-" + id, url: data.url, title: data.title, date: data.date, format: data.format,
    source: data.show ?? data.sources[0].name, author: data.speaker ?? data.book?.author,
    minutes: data.minutes, brief: data.brief, summary: body?.trim() ?? "", tags: data.tags,
    topics: data.topics, person: data.person, edition: { date: data.date, item: id },
  };
}

function collectedEntry({ id, data }: CaptureRecord, previous?: KnowledgeEntry): KnowledgeEntry {
  const { author, minutes, tags = [], topics = [], person, edition } = previous ?? {};
  return {
    id: "capture-" + id, captureId: id,
    url: data.url, title: data.title, date: data.date, format: data.format,
    source: data.source, author: data.author ?? author,
    minutes: data.minutes ?? minutes, brief: data.brief, summary: data.summary,
    tags: unique([...data.tags, ...tags]),
    topics: unique([...data.topics, ...topics]),
    person: data.person ?? person, edition,
  };
}

/** One record per original link. A capture can enrich an older daily pick without
 * rewriting its edition, changing its date, or spending a daily slot. */
export function knowledgeArchive(daily: DailyRecord[], captures: CaptureRecord[]): KnowledgeEntry[] {
  const links = new Map<string, KnowledgeEntry>();
  for (const record of daily.toSorted((a, b) => b.data.date.localeCompare(a.data.date))) {
    const key = normalizeUrl(record.data.url);
    if (!links.has(key)) links.set(key, dailyEntry(record));
  }
  for (const record of captures) {
    const key = normalizeUrl(record.data.url);
    links.set(key, collectedEntry(record, links.get(key)));
  }
  return [...links.values()].toSorted((a, b) => Number(Boolean(b.captureId)) - Number(Boolean(a.captureId))
    || b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/** Explicit source/author, topic names and the stored summary are searchable.
 * This searches our own notes, not the full text of the linked website. */
export function knowledgeMatches(entry: KnowledgeEntry, query: string, names: string[] = []) {
  const text = [entry.title, entry.url, entry.brief, entry.summary, entry.source, entry.author,
    entry.format, ...entry.tags, ...entry.topics, ...names].join(" ").toLocaleLowerCase();
  return query.toLocaleLowerCase().trim().split(/\s+/).every(word => text.includes(word));
}

export function captureProblems(entries: CaptureRecord[], people: Set<string>, topics: Set<string>) {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { id, data } of entries) {
    const key = normalizeUrl(data.url);
    if (seen.has(key)) problems.push(`captures/${id}: duplicate captured URL ${key}`);
    seen.add(key);
    if (data.person && !people.has(data.person)) problems.push(`captures/${id}: unknown person ${data.person}`);
    for (const topic of data.topics) if (!topics.has(topic)) problems.push(`captures/${id}: unknown topic ${topic}`);
  }
  return problems;
}
