import { normalizeUrl } from "@lib/links";
import { describe, expect, it } from "vitest";
import { blueskyCandidates, durationMinutes, youtubeMinutes, mergeCandidates, parseFeed, type Candidate } from "./parse";

const RSS = `<?xml version="1.0"?><rss version="2.0"><channel><title>claude.dev Blog</title>
<item><title><![CDATA[Rethinking Claude Code &amp; you]]></title>
<link>https://claude.dev/blog/rethinking/</link>
<pubDate>Wed, 16 Dec 2026 12:00:00 GMT</pubDate>
<description><![CDATA[<p>Our best practices moved <b>from the prompt</b> to your setup.</p>]]></description></item>
</channel></rss>`;

const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom">
<entry><id>tag:github.com,2008:Repository/1/v3.6.0-rc.20</id>
<updated>2026-12-18T08:34:19Z</updated>
<link rel="alternate" type="text/html" href="https://github.com/vuejs/core/releases/tag/v3.6.0-rc.20"/>
<title>v3.6.0-rc.20</title><content type="html">&lt;p&gt;See CHANGELOG&lt;/p&gt;</content></entry>
</feed>`;

describe("parseFeed", () => {
  it("reads RSS items with CDATA and entities", () => {
    expect(parseFeed(RSS)).toEqual([
      {
        title: "Rethinking Claude Code & you",
        url: "https://claude.dev/blog/rethinking/",
        publishedAt: "2026-12-16T12:00:00.000Z",
        snippet: "Our best practices moved from the prompt to your setup.",
      },
    ]);
  });

  it("skips automated build tags only for feeds that exclude them", () => {
    const titles = ["T3 Code v0.1.17", "mobile-android-build/2.6.2/abc", "T3 Code Nightly 0.1.18"];
    const feed = `<feed>${titles.map((title, i) =>
      `<entry><title>${title}</title><link rel="alternate" href="https://example.org/releases/${i}"/></entry>`
    ).join("")}</feed>`;
    expect(parseFeed(feed, ["mobile-android-build/"]).map(entry => entry.title)).toEqual([titles[0], titles[2]]);
    expect(parseFeed(feed).map(entry => entry.title)).toEqual(titles);
  });

  it("reads Atom entries and their alternate link", () => {
    expect(parseFeed(ATOM)).toMatchObject([
      { title: "v3.6.0-rc.20", url: "https://github.com/vuejs/core/releases/tag/v3.6.0-rc.20", snippet: "See CHANGELOG" },
    ]);
  });
});

const blueskyPost = (rkey: string, extra: object = {}) => ({
  post: {
    uri: `at://did:plc:x/app.bsky.feed.post/${rkey}`,
    author: { handle: "danielroe.dev" },
    record: { text: "worth reading", createdAt: "2026-12-18T10:00:00Z" },
    ...extra,
  },
});

it("uses a shared link as the Bluesky candidate and drops reposts", () => {
  const candidates = blueskyCandidates(
    [
      blueskyPost("own"),
      blueskyPost("link", { embed: { external: { uri: "https://roe.dev/blog/x", title: "A post" } } }),
      { ...blueskyPost("repost"), reason: { $type: "repost" } },
    ],
    "Daniel Roe (Bluesky)"
  );
  expect(candidates.map(candidate => [candidate.url, candidate.title])).toEqual([
    ["https://bsky.app/profile/danielroe.dev/post/own", "worth reading"],
    ["https://roe.dev/blog/x", "A post"],
  ]);
});

describe("mergeCandidates", () => {
  const since = new Date("2026-12-18T00:00:00Z");
  const hn: Candidate = { url: "https://www.example.com/post/?utm_source=hn#top", title: "Post", source: "HN", detail: "500 points", publishedAt: "2026-12-18T09:00:00Z" };
  const rss: Candidate = { url: "https://example.com/post", title: "Post", source: "Example (RSS)", publishedAt: "2026-12-18T08:00:00Z", follow: { kind: "person", ref: "someone", always: false } };

  it("merges the same link from two sources and keeps who it came from", () => {
    expect(mergeCandidates([hn, hn, rss], new Set(), since)).toEqual([
      { ...hn, source: "HN + Example (RSS)", follow: rss.follow },
    ]);
  });

  it("drops links that already ran and posts older than the window", () => {
    const old = { ...rss, url: "https://example.com/old", publishedAt: "2026-12-01T00:00:00Z" };
    expect(mergeCandidates([hn, old], new Set([normalizeUrl("https://example.com/post")]), since)).toEqual([]);
  });
});

describe("talks and podcasts", () => {
  it("reads episode length in seconds, mm:ss or hh:mm:ss, and ignores anything else", () => {
    expect(durationMinutes("1726")).toBe(29);
    expect(durationMinutes("34:21")).toBe(34);
    expect(durationMinutes("1:44:02")).toBe(104);
    expect(durationMinutes("45 minutes")).toBeUndefined();
    expect(durationMinutes(undefined)).toBeUndefined();
  });

  it("keeps a podcast's duration and a YouTube video's thumbnail", () => {
    const podcast = `<rss><channel><item><title>Episode 1</title><link>https://pod.test/1</link>
<itunes:duration>00:56:10</itunes:duration></item></channel></rss>`;
    const youtube = `<feed><entry><title>Scaling Warp on Effect</title>
<link rel="alternate" href="https://www.youtube.com/watch?v=Zk8ceP_1vUY"/>
<media:group><media:thumbnail url="https://i3.ytimg.com/vi/Zk8ceP_1vUY/hqdefault.jpg" width="480" height="360"/></media:group>
</entry></feed>`;
    expect(parseFeed(podcast)[0]).toMatchObject({ title: "Episode 1", minutes: 56 });
    expect(parseFeed(youtube)[0]).toMatchObject({ thumbnail: "https://i3.ytimg.com/vi/Zk8ceP_1vUY/hqdefault.jpg" });
  });
});

it("only uses the runtime of the requested YouTube video", () => {
  const page = '{"lengthSeconds":"150","videoDetails":{"videoId":"Zk8ceP_1vUY","lengthSeconds":"1320"}}';
  expect(youtubeMinutes(page, "Zk8ceP_1vUY")).toBe(22);
  expect(youtubeMinutes(page, "DIfl32XgH_E")).toBeUndefined();
});
