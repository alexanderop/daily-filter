import { describe, expect, it } from "vitest";
import { feedLinks, looksLikeFeed, mergeActivity, pageDescription, slugify, socialLinks } from "./discover";

const PAGE = `<html><head>
<meta property="og:description" content="Vue &amp; Nuxt core team member.">
<link rel="alternate" type="application/rss+xml" title="Blog" href="/feed.xml">
<link rel="alternate" type="application/rss+xml" href="/comments/feed.xml">
<link rel="stylesheet" href="/style.css">
</head><body>
<a href="https://github.com/manniL">GitHub</a> <a href="https://github.com/sponsors/manniL">Sponsor</a>
<a href="https://github.com/manniL">again</a> <a href="https://github.com/nuxt/nuxt">repo</a>
<a href='https://bsky.app/profile/thealexlichter.com'>Bluesky</a>
<a href="https://www.youtube.com/@TheAlexLichter">YouTube</a>
<a href="https://twitter.com/TheAlexLichter">Twitter</a> <a href="https://x.com/intent/tweet?text=hi">share</a>
</body></html>`;

describe("reading a personal website", () => {
  it("finds the announced feed, resolved against the page, without comment feeds", () => {
    expect(feedLinks(PAGE, "https://www.lichter.io/")).toEqual(["https://www.lichter.io/feed.xml"]);
  });

  it("finds one handle per network and ignores sponsors, repos and share links", () => {
    expect(socialLinks(PAGE)).toEqual({
      github: "manniL",
      bluesky: "thealexlichter.com",
      youtube: "TheAlexLichter",
      x: "TheAlexLichter",
    });
  });

  it("uses the page description and makes a file id from the name", () => {
    expect(pageDescription(PAGE)).toBe("Vue & Nuxt core team member.");
    expect(slugify("Jürgen O'Neil Jr.")).toBe("jurgen-o-neil-jr");
  });

  it("tells a feed from an HTML page", () => {
    expect(looksLikeFeed('<?xml version="1.0"?><rss version="2.0">')).toBe(true);
    expect(looksLikeFeed("<!doctype html><html>")).toBe(false);
  });
});

const post = (day: number) => ({ date: `2026-12-${String(day).padStart(2, "0")}`, text: `Post ${day}`, kind: "post", url: `https://x.test/${day}` });

it("merges new posts into activity once, newest first, keeping ten", () => {
  const merged = mergeActivity([post(3), post(1)], [post(3), ...Array.from({ length: 10 }, (_, i) => post(i + 5))]);
  expect(merged).toHaveLength(10);
  expect(merged[0]).toEqual(post(14));
  expect(merged.filter(entry => entry.url === "https://x.test/3")).toHaveLength(0);
  expect(mergeActivity([post(3)], [post(3)])).toEqual([post(3)]);
});
