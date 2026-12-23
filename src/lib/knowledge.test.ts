import { expect, it } from "vitest";
import { captureSchema, itemSchema } from "./schema";
import { captureProblems, knowledgeArchive, knowledgeMatches } from "./knowledge";
import { includeCapturedMedia, mediaPath } from "./media";

const video = "https://youtu.be/u5QP7pgu1QY?si=share-token";
const canonical = "https://www.youtube.com/watch?v=u5QP7pgu1QY";
const capture = captureSchema.parse({
  title: "Property testing in the browser", url: video, date: "2026-12-23",
  source: "Boundary", author: "Oskar Wickström", brief: "One invariant.",
  summary: "Vary interaction sequences.", tags: ["testing"], topics: ["browser-testing"],
});
const daily = itemSchema.parse({
  title: "Original pick", url: canonical, date: "2026-12-20",
  sources: [{ name: "Boundary" }], minutes: 65, brief: "Original takeaway.",
  why: "Test a rule.", tags: ["model-checking"],
});

it("merges a capture with the existing daily pick across YouTube aliases", () => {
  const entries = knowledgeArchive([{ id: "original", data: daily }], [{ id: "capture", data: capture }]);
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({
    id: "capture-capture", format: "video", minutes: 65,
    edition: { date: "2026-12-20", item: "original" },
    tags: ["testing", "model-checking"],
  });
  expect(knowledgeMatches(entries[0], "Oskar interaction testing")).toBe(true);
  expect(knowledgeMatches(entries[0], "garbage")).toBe(false);
});

it("keeps a standalone capture without an edition and exposes it in Videos", () => {
  const entries = knowledgeArchive([], [{ id: "capture", data: capture }]);
  expect(entries[0].edition).toBeUndefined();
  expect(entries[0].minutes).toBeUndefined();
  const videos = includeCapturedMedia("video", [], [{ id: "capture", data: capture }], new Set());
  expect(videos).toHaveLength(1);
  expect(mediaPath(videos[0])).toBe("/library/#capture-capture");
  expect(includeCapturedMedia("podcast", [], [{ id: "capture", data: capture }], new Set())).toEqual([]);
});

it("rejects duplicate captures and broken references", () => {
  const problems = captureProblems([
    { id: "first", data: capture },
    { id: "second", data: { ...capture, url: canonical, person: "unknown" } },
  ], new Set(), new Set(["browser-testing"]));
  expect(problems).toEqual([
    "captures/second: duplicate captured URL " + canonical,
    "captures/second: unknown person unknown",
  ]);
});

it("does not accept credentials, obvious private hosts or access tokens", () => {
  for (const url of ["https://user:pass@example.org", "https://example.org?token=abc", "https://127.0.0.1/a", "file:///tmp/a", "not a URL"])
    expect(captureSchema.safeParse({ ...capture, url }).success).toBe(false);
});
