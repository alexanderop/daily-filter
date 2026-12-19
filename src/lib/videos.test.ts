import { expect, it } from "vitest";
import { mediaArchive, mediaPath } from "./media";
import { youtubeId } from "./videos";

const id = "Zk8ceP_1vUY";

it("recognizes YouTube videos without treating a channel, playlist or unrelated host as a video", () => {
  for (const url of [
    `https://www.youtube.com/watch?list=abc&v=${id}&t=32`, `https://youtu.be/${id}?si=xx`,
    `https://m.youtube.com/shorts/${id}`, `https://youtube.com/live/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ]) expect(youtubeId(url)).toBe(id);
  for (const url of [
    "https://youtube.com/@channel", "https://youtube.com/playlist?list=abc",
    `https://notyoutube.com/watch?v=${id}`, "https://youtu.be/invalid",
  ]) expect(youtubeId(url)).toBeUndefined();
});

it("keeps the original full pick across repeated shares and includes videos unique to Following", () => {
  const entry = { kind: "person", ref: "alex", label: "video", text: "Demo" } as const;
  const data = {
    format: "talk" as const, topics: [], title: "Talk", url: `https://youtube.com/watch?v=${id}`, minutes: 20,
    brief: "Summary", tags: ["effect"], sources: [{ name: "Conference" }],
  };
  const videos = mediaArchive("video", [
    { date: "2026-12-19", sections: [], following: [
      { ...entry, url: `https://youtu.be/${id}` },
      { ...entry, url: "https://youtu.be/DIfl32XgH_E" }, entry,
    ] },
    { date: "2026-12-15", sections: [{ items: [
      { id: "talk", data }, { id: "other", data: { ...data, url: "https://example.com" } },
    ] }], following: [] },
  ], new Map([["alex", "Alex"]]), new Set());
  expect(videos.map(video => video.source)).toEqual(["Alex", "Conference"]);
  expect(videos.map(mediaPath)).toEqual(["/editions/2026-12-19/#following-title", "/editions/2026-12-15/#talk"]);
});
