import { expect, it } from "vitest";
import { readerSchema, reconcileMediaSaves } from "./briefing";
import { mediaArchive, mediaPath, mediaSaveId, podcastKey } from "./media";

const url = "https://example.com/podcast?i=42";
const shared = "https://www.example.com/podcast/?utm_medium=email&utm_source=show&i=42#t=50";
const show = { kind: "topic", ref: "show", label: "episode", text: "Interview", url: shared } as const;

it("keeps a full episode over a tracked mention, includes Following, and ignores unrelated links", () => {
  const data = {
    title: "Interview", format: "podcast" as const, topics: ["show"], show: "Show", url,
    minutes: 32, brief: "One idea", tags: [], sources: [{ name: "RSS" }],
  };
  const entries = mediaArchive("podcast", [
    { date: "2026-12-19", sections: [], following: [
      show, { ...show, url: "https://example.com/podcast?i=43", label: "talk" },
      { ...show, label: "post", url: "https://example.com/blog" },
    ] },
    { date: "2026-12-16", sections: [{ items: [
      { id: "interview", data }, { id: "article", data: { ...data, url: "https://example.com/post", format: "article" } },
    ] }], following: [] },
  ], new Map([["show", "Show"]]), new Set(["show"]));
  expect(entries.map(mediaPath)).toEqual(["/editions/2026-12-19/#following-title", "/editions/2026-12-16/#interview"]);
  expect(entries.map(mediaSaveId)).toEqual(["podcast:https://example.com/podcast?i=43", "interview"]);
});

it("retains a saved podcast when it becomes a ranked pick", () => {
  const saved = readerSchema.parse({ decisions: { [podcastKey(shared)]: "saved" } });
  expect(reconcileMediaSaves(saved, [{ id: "interview", url }]).decisions).toEqual({ interview: "saved" });
});

it("shares one Library save between Videos and Podcasts for a YouTube-hosted episode", () => {
  const entry = { ...show, url: "https://youtu.be/Zk8ceP_1vUY" };
  const editions = [{ date: "2026-12-19", sections: [], following: [entry] }];
  const ids = (kind: "video" | "podcast") => mediaArchive(kind, editions, new Map(), new Set(["show"])).map(mediaSaveId);
  expect(ids("video")).toEqual(["youtube:Zk8ceP_1vUY"]);
  expect(ids("podcast")).toEqual(ids("video"));
});
