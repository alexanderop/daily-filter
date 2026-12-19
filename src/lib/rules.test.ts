import { describe, expect, it } from "vitest";
import {
  allEditionProblems,
  appendFeedback,
  average,
  latestRatings,
  parseFeedback,
  scoreOf,
  weekOf,
} from "./rules";
import type { Edition } from "./schema";

const DAY = "2026-12-19";
const ids = (count: number, prefix = "item") => Array.from({ length: count }, (_, i) => `${prefix}-${i + 1}`);
const itemsFor = (list: string[], date = DAY) =>
  new Map(list.map(id => [id, { url: `https://example.com/${id}`, date }]));
const edition = (items: string[], date = DAY, following: Edition["following"] = []): Edition => ({
  date,
  scanned: 100,
  sourceCount: 5,
  sections: [{ title: "Must read", items }],
  following,
});

describe("edition rules", () => {
  it("accepts ten items and refuses an eleventh", () => {
    const ten = ids(10);
    const eleven = ids(11);
    expect(allEditionProblems([edition(ten)], itemsFor(ten), new Set())).toEqual([]);
    expect(allEditionProblems([edition(eleven)], itemsFor(eleven), new Set())).toEqual([
      `${DAY} has 11 items; the limit is 10`,
    ]);
  });

  it("allows three talks, videos or podcasts and refuses a fourth", () => {
    const list = ids(4);
    const items = new Map(list.map((id, index) => [id, { url: `https://example.com/${id}`, date: DAY, format: index === 0 ? ("talk" as const) : ("podcast" as const) }]));
    expect(allEditionProblems([edition(list.slice(0, 3))], items, new Set())).toEqual([]);
    expect(allEditionProblems([edition(list)], items, new Set())).toEqual([
      `${DAY} has 4 talks, videos and podcasts; the limit is 3`,
    ]);
  });

  it("refuses a link that already ran in an earlier edition, even under a new id", () => {
    const items = new Map([
      ["old", { url: "https://example.com/post", date: "2026-12-18" }],
      ["again", { url: "https://example.com/post", date: DAY }],
    ]);
    const problems = allEditionProblems([edition(["again"]), edition(["old"], "2026-12-18")], items, new Set());
    expect(problems).toEqual([`${DAY} repeats https://example.com/post from an earlier edition`]);
  });

  it("names missing items, items from another day and unknown follows", () => {
    const items = itemsFor(["moved"], "2026-12-01");
    const following = [{ ref: "nobody", kind: "person" as const, text: "Posted", label: "post" }];
    expect(allEditionProblems([edition(["missing", "moved"], DAY, following)], items, new Set(["someone"]))).toEqual([
      `${DAY} lists missing, but content/items/missing.md does not exist`,
      `${DAY} lists moved, which belongs to 2026-12-01`,
      `${DAY} follows nobody, which is not in people/ or topics/`,
    ]);
  });
});

const line = (rating: unknown) => JSON.stringify({ date: DAY, item: "a", rating, at: "t" });

describe("feedback", () => {
  it("appends without touching existing lines, and the last rating for an item wins", () => {
    const first = appendFeedback("", [{ item: "a", rating: 9 }], DAY, "t1");
    const unterminated = first.trimEnd();
    const second = appendFeedback(unterminated, [{ item: "a", rating: 4 }, { item: "b", rating: 10 }], DAY, "t2");

    expect(second.startsWith(unterminated + "\n")).toBe(true);
    const { lines, invalid } = parseFeedback(second);
    expect(invalid).toEqual([]);
    expect(Object.fromEntries(latestRatings(lines))).toEqual({ a: 4, b: 10 });
  });

  it("reports unreadable lines by number so the build can refuse them", () => {
    const text = [line(7), "", "not json", '{"item":"b"}', line(11), line(7.5), line("up")].join("\n");
    expect(parseFeedback(text).invalid).toEqual([3, 4, 5, 6, 7]);
  });

  it("averages only rated items, and a score of 0 still counts", () => {
    const ratings = new Map([["a", 9], ["b", 0], ["c", 6]]);
    const score = scoreOf(["a", "b", "c", "unrated"], ratings);
    expect(score).toEqual({ total: 15, rated: 3 });
    expect(average(score)).toBe(5);
    expect(average(scoreOf(["unrated"], ratings))).toBeNull();
  });
});

it("groups days into ISO weeks that start on Monday", () => {
  expect(weekOf("2026-12-19")).toBe("2026-12-14");
  expect(weekOf("2026-12-14")).toBe("2026-12-14");
  expect(weekOf("2026-12-13")).toBe("2026-12-07");
});
