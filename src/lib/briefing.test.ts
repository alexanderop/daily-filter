import { expect, it } from "vitest";
import { callKey, catchUp, isLate, readerSchema, reconcileMediaSaves, shelf, upcomingCalls, visit, type PickSummary } from "./briefing";
import { allEditionProblems, bookProblems } from "./rules";
import { conferenceSchema, itemSchema, type ItemFormat } from "./schema";

function pick(day: number, rank: number): PickSummary {
  return {
    id: `day-${day}-pick-${rank}`, date: `2026-12-${day}`, rank, format: "article",
    title: "Test", brief: "One idea", url: "https://example.org/", minutes: 5,
  };
}

it("only offers catch-up after a gap, and retains it across reloads until dismissed", () => {
  const first = visit(readerSchema.parse({}), "2026-12-13");
  expect(first.missed).toBeUndefined();
  const next = visit(first, "2026-12-14");
  expect(next.missed).toBeUndefined();
  const returned = visit(next, "2026-12-19");
  expect(returned.missed).toEqual({ after: "2026-12-14", before: "2026-12-19" });
  expect(visit(returned, "2026-12-19")).toEqual(returned);
  expect(visit(returned, "2026-12-15")).toEqual(returned);
  expect(visit({ ...returned, missed: undefined }, "2026-12-19").missed).toBeUndefined();
});

it("selects ten highlights across missed editions and skips handled picks and finished days", () => {
  const picks = [14, 15, 16, 17, 18, 19].flatMap(day => Array.from({ length: 10 }, (_, i) => pick(day, i + 1)));
  const state = visit(readerSchema.parse({
    lastVisit: "2026-12-14", finished: ["2026-12-16"],
    decisions: { "day-17-pick-1": "saved", "day-18-pick-2": "skip", "day-15-pick-2": "known" },
  }), "2026-12-19");
  const results = catchUp(picks, state, new Set(["day-17-pick-2"]));
  expect(results).toHaveLength(10);
  expect(results.slice(0, 5)).toEqual([pick(18, 1), pick(15, 1), pick(18, 3), pick(17, 3), pick(15, 3)]);
  expect(results.every(item => ["2026-12-15", "2026-12-17", "2026-12-18"].includes(item.date))).toBe(true);
  const snapshot = readerSchema.parse({ ...state, missed: { ...state.missed, ids: results.map(entry => entry.id) } });
  snapshot.decisions[results[0].id] = "saved";
  expect(catchUp(picks, snapshot, new Set())).toEqual(results);
  expect(shelf({ ...pick(18, 2), format: "talk" })).toBe("video");
});

it("warns only after the Berlin morning grace period", () => {
  expect(isLate("2026-12-18", { day: "2026-12-19", time: "05:59" })).toBe(false);
  expect(isLate("2026-12-18", { day: "2026-12-19", time: "06:00" })).toBe(true);
  expect(isLate("2026-12-17", { day: "2026-12-19", time: "00:30" })).toBe(true);
  expect(isLate("2026-12-19", { day: "2026-12-19", time: "06:00" })).toBe(false);
});

it("reminds only for nearby open calls and scopes a decision to an event edition", () => {
  const data = conferenceSchema.parse({
    name: "Conf", place: "Berlin, Germany", start: "2027-03-20", cfp: "2026-12-22",
    cfpOpenAsOf: "2026-12-18", cfpTime: "14:00", cfpUrl: "https://example.org/submit",
  });
  const primary = { id: "conf", data };
  const events = [
    primary, { id: "online", data: { ...data, place: "Online" } },
    { id: "unconfirmed", data: { ...data, cfpOpenAsOf: undefined } },
    { id: "later", data: { ...data, cfp: "2026-12-26" } },
    { id: "visited", data: { ...data, community: true } },
  ];
  expect(upcomingCalls(events, { day: "2026-12-19", time: "11:00" }, ["visited"])).toEqual([primary]);
  expect(upcomingCalls(events, { day: "2026-12-22", time: "14:00" }, ["visited"])).toEqual([]);
  expect(callKey(primary)).not.toEqual(callKey({ id: "conf", data: { ...data, start: "2028-03-20" } }));
});

it("requires two different followed people and independent book recommendation links", () => {
  const first = { person: "alpha", url: "https://first.example/review", reason: "Useful examples" };
  const second = { person: "beta", url: "https://second.example/review", reason: "Helped me teach testing" };
  const info = { ...pick(12, 1), format: "book", why: "Testing", sources: [{ name: "Sample" }] };
  const book = { author: "Author", publisher: "Publisher", endorsements: [first, second] };
  expect(itemSchema.safeParse(info).success).toBe(false);
  for (const endorsements of [[first], [first, { ...second, person: first.person }], [first, { ...second, url: first.url + "?ref=x" }]]) {
    expect(itemSchema.safeParse({ ...info, book: { ...book, endorsements } }).success).toBe(false);
  }
  const item = itemSchema.parse({ ...info, book });
  const both = new Set(["alpha", "beta"]);
  expect(bookProblems(item, both)).toEqual([]);
  expect(bookProblems(item, new Set(["alpha"]))).toHaveLength(1);
  expect(bookProblems({ ...item, url: "https://first.example/book" }, both)).toHaveLength(1);
});

it("counts books within the ten, with a separate cap from audio and video", () => {
  const date = "2026-12-12";
  const formats: ItemFormat[] = ["talk", "podcast", "video", "book", "book"];
  const items = new Map(formats.map((format, i) => [
    `item-${i}`, { format, url: "https://example.org/" + i, date },
  ]));
  const check = (size: number) => allEditionProblems([{
    date, scanned: 20, sourceCount: 3, following: [],
    sections: [{ title: "Picks", items: [...items.keys()].slice(0, size) }],
  }], items, new Set());
  expect(check(4)).toEqual([]);
  expect(check(5)).toEqual([date + " has more than one book recommendation"]);
});

it("preserves saved Following videos when an edition recommends the same video under a new URL", () => {
  const saved = readerSchema.parse({ decisions: { "youtube:Zk8ceP_1vUY": "saved" } });
  const picks = [{ id: "warp", url: "https://youtube.com/watch?v=Zk8ceP_1vUY&t=10" }];
  const moved = reconcileMediaSaves(saved, picks);
  expect(moved.decisions).toEqual({ warp: "saved" });
  expect(reconcileMediaSaves(moved, picks)).toBe(moved);
});
