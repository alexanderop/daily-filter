import { expect, it } from "vitest";
import { mediaArchive } from "@lib/media";
import { itemSchema, topicSchema } from "@lib/schema";
import { markdown } from "./content";
import { assembleEdition, collectionSchema, selectionSchema, type Catalog } from "./edition";
import { alwaysUpdates, mergeCandidates } from "./parse";
import { recentScores } from "./review";

const now = new Date("2026-12-19T23:15:00Z");
const watch = "https://www.youtube.com/watch?v=Zk8ceP_1vUY";
const short = "https://youtu.be/Zk8ceP_1vUY?t=25";
const podcast = "https://example.org/episode";
const post = { title: "My post", url: "https://alexop.dev/posts/my-post" };
const auto = { title: "News", url: "https://example.org/news", source: "Feed", follow: { ref: "feed", kind: "source", always: true } };
const catalog: Catalog = {
  items: new Map(), editions: [], people: new Set(), posts: [post],
  topics: new Map([
    ["show", topicSchema.parse({ name: "My Show", kind: "podcast" })],
    ["feed", topicSchema.parse({ name: "Feed", kind: "source", always: true })],
  ]),
};
const scan = collectionSchema.parse({
  generatedAt: now.toISOString(), scanned: 100, sourceCount: 6,
  errors: [{ source: "r/vuejs", error: "secret" }, { source: "r/programming" }],
  candidates: [
    { title: "A video", url: watch, source: "Channel" },
    { title: "Interview", url: podcast, source: "Show", minutes: 41, follow: { ref: "show", kind: "podcast", always: false } },
    auto,
  ],
});
const copy = { brief: "One thing", why: "Why", summary: "What happened." };
const selection = selectionSchema.parse({ picks: [
  { ...copy, url: short, minutes: 23, posts: ["my-post"] }, { ...copy, url: podcast },
] });

it("turns one selection into a Berlin edition, both archives and automatic Following with no media tags", () => {
  const { edition, items } = assembleEdition(selection, scan, catalog, now);
  expect(edition).toMatchObject({
    date: "2026-12-20", scanned: 100, sourceCount: 6, missingSources: ["Reddit"],
    sections: [{ title: "Watch & listen", items: ["a-video", "interview"] }],
    following: [{ ref: "feed", label: "post", text: "News" }],
  });
  const md = markdown(edition, "");
  expect(md).toContain('completedAt: "2026-12-19T23:15:00.000Z"');
  expect(md).not.toContain("secret");
  expect(items[0].data).toMatchObject({ format: "video", myPosts: [post], tags: [] });
  expect(items[1].data).toMatchObject({ format: "podcast", minutes: 41, topics: ["show"], show: "My Show" });
  const resolved = [{ ...edition, sections: [{ items }] }];
  const archive = (kind: "video" | "podcast") => mediaArchive(kind, resolved, new Map(), new Set(["show"]));
  expect(archive("video").map(item => item.url)).toEqual([short]);
  expect(archive("podcast").map(item => item.url)).toEqual([podcast]);
});

it("infers episodes in Following and never repeats an always-followed link", () => {
  const priorPick = selectionSchema.parse({ picks: [{ ...copy, title: "First", minutes: 3, url: "https://example.org/first" }] });
  const prior = assembleEdition(priorPick, scan, catalog, now);
  const next = selectionSchema.parse({ picks: [{ ...copy, url: "https://example.org/a", title: "Other", minutes: 3 }],
    following: [{ url: podcast }] });
  const tomorrow = new Date("2026-12-21T06:00:00Z");
  const { edition } = assembleEdition(next, { ...scan, generatedAt: tomorrow.toISOString() }, {
    ...catalog, editions: [prior.edition], items: new Map(prior.items.map(item => [item.id, item.data])),
  }, tomorrow);
  expect(edition.following).toEqual([{ ref: "show", kind: "topic", label: "podcast", text: "Interview", url: podcast, minutes: 41 }]);
});

it("rejects stale input, repeated video aliases and unverifiable blog links before producing files", () => {
  expect(() => assembleEdition(selection, scan, catalog, new Date("2026-12-21"))).toThrow(/Stale/);
  const repeated = selectionSchema.parse({ picks: [selection.picks[0], { ...selection.picks[0], url: watch, id: "another" }] });
  expect(() => assembleEdition(repeated, scan, catalog, now)).toThrow(/same link/);
  expect(() => assembleEdition(selection, scan, { ...catalog, posts: [] }, now)).toThrow(/Unknown alexop/);
  expect(catalog.items.size).toBe(0);
});

it("recovers missed always-followed stories up to the last known entry and keeps RSS metadata after a merge", () => {
  const since = new Date("2026-12-20");
  const news = { ...scan.candidates[2], publishedAt: "2026-12-15T00:00:00Z" };
  const last = { ...news, url: "https://example.org/last" };
  const fresh = alwaysUpdates([news, last, { ...news, url: "https://example.org/old" }], new Set([last.url]), since);
  expect(mergeCandidates(fresh, new Set(), since)).toEqual([news]);
  const hn = { url: podcast + "?utm_source=hn", title: "Interview", source: "HN" };
  expect(mergeCandidates([hn, scan.candidates[1]], new Set(), since)).toMatchObject([{ minutes: 41, follow: { kind: "podcast" } }]);
});

it("uses the time a score was submitted, including zero on a past edition", () => {
  const line = { date: "2026-12-03", item: "old", rating: 0, at: now.toISOString() };
  expect(recentScores([{ ...line, rating: 9 }, line], "2026-12-20")).toEqual([line]);
});

it("handles direct YouTube links in hand-authored files too and preserves a more specific format", () => {
  const data = { ...copy, title: "Talk", date: "2026-12-20", url: short, sources: [{ name: "HN" }], minutes: 4 };
  expect(itemSchema.parse(data).format).toBe("video");
  expect(itemSchema.parse({ ...data, format: "talk" }).format).toBe("talk");
});

it("keeps automatic updates outside the ranked picks and prevents selecting a story twice", () => {
  const automatic = selectionSchema.parse({ picks: [{ ...copy, url: auto.url, minutes: 3 }] });
  expect(() => assembleEdition(automatic, scan, catalog, now)).toThrow(/Already included in Following/);
  const doubled = selectionSchema.parse({ ...selection, following: [{ url: watch, ref: "feed" }] });
  expect(() => assembleEdition(doubled, scan, catalog, now)).toThrow(/Already selected as a pick/);
  const four = selectionSchema.parse({ picks: [1, 2, 3, 4].map(n => ({
    ...copy, section: "Must read", title: `Post ${n}`, url: `https://example.org/${n}`, minutes: 4,
  })) });
  expect(() => assembleEdition(four, scan, catalog, now)).toThrow(/three Must read/);
});
