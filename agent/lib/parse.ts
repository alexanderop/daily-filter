/**
Pure parsers for the feeds the daily agent reads. No network here, so every
format is covered by tests with captured samples.
*/

export interface Candidate {
  url: string;
  title: string;
  /** Where it was found, e.g. "HN", "r/vuejs", "Simon Willison (RSS)". */
  source: string;
  detail?: string;
  discussionUrl?: string;
  publishedAt?: string;
  snippet?: string;
  /** Running time in minutes, for podcast episodes (itunes:duration). */
  minutes?: number;
  /** Preview image, for YouTube videos (media:thumbnail). */
  thumbnail?: string;
  /** Set when the candidate came from a followed person, topic or source. */
  follow?: { kind: "person" | "topic" | "source" | "channel" | "podcast"; ref: string; always: boolean };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text: string): string {
  return text.replaceAll(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code: string) => {
    if (code.startsWith("#x") || code.startsWith("#X")) return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

const unwrap = (text: string) => text.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");

const stripTags = (value: string) => value.replaceAll(/<[^>]+>/g, " ");

export const plainText = (html: string, max = 280): string => {
  // Feeds often entity-encode their HTML, so strip tags again after decoding.
  const text = stripTags(decodeEntities(stripTags(unwrap(html)))).replaceAll(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

function tag(block: string, names: string[]): string | undefined {
  for (const name of names) {
    const match = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
    if (match) return unwrap(match[1]).trim();
  }
  return undefined;
}

function atomLink(block: string): string | undefined {
  const links = [...block.matchAll(/<link\b([^>]*)\/?>/gi)].map(match => match[1]);
  const alternate = links.find(attrs => !/rel=["'](?!alternate)/i.test(attrs)) ?? links[0];
  return alternate?.match(/href=["']([^"']+)["']/i)?.[1];
}

function toIso(date: string | undefined): string | undefined {
  if (!date) return undefined;
  const time = Date.parse(date);
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}

/**
Items from an RSS 2.0 or Atom document, newest first as the feed lists them.
*/
/** itunes:duration as minutes: "1726" (seconds), "34:21" or "1:44:02". */
export function durationMinutes(value: string | undefined): number | undefined {
  if (!value || !/^\d+(:\d{1,2}){0,2}$/.test(value.trim())) return undefined;
  const parts = value.trim().split(":").map(Number);
  const seconds = parts.length === 1 ? parts[0] : parts.reduce((total, part) => total * 60 + part, 0);
  return seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : undefined;
}

export interface FeedEntry {
  title: string;
  url: string;
  publishedAt?: string;
  snippet?: string;
  minutes?: number;
  thumbnail?: string;
}

export function parseFeed(xml: string): FeedEntry[] {
  const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(match => match[0]);
  return blocks.flatMap(block => {
    const title = plainText(tag(block, ["title"]) ?? "", 300);
    const rssLink = tag(block, ["link"]);
    const url = decodeEntities(rssLink && /^https?:/.test(rssLink) ? rssLink : (atomLink(block) ?? ""));
    if (!title || !url) return [];
    const summary = tag(block, ["description", "summary", "content", "media:description"]);
    return [
      {
        title,
        url,
        publishedAt: toIso(tag(block, ["pubDate", "published", "updated", "dc:date"])),
        snippet: summary ? plainText(summary) : undefined,
        minutes: durationMinutes(tag(block, ["itunes:duration"])),
        thumbnail: block.match(/<media:thumbnail\b[^>]*\burl="([^"]+)"/i)?.[1],
      },
    ];
  });
}

export interface HnHit {
  objectID: string;
  title?: string | null;
  url?: string | null;
  points?: number | null;
  num_comments?: number | null;
  created_at?: string;
}

export function hnCandidates(hits: HnHit[], source = "HN"): Candidate[] {
  return hits.flatMap(hit => {
    if (!hit.title) return [];
    const discussionUrl = `https://news.ycombinator.com/item?id=${hit.objectID}`;
    return [
      {
        url: hit.url || discussionUrl,
        title: hit.title,
        source,
        detail: `${hit.points ?? 0} points · ${hit.num_comments ?? 0} comments`,
        discussionUrl,
        publishedAt: hit.created_at,
      },
    ];
  });
}

export interface BlueskyFeedEntry {
  reason?: unknown;
  post: {
    uri: string;
    author: { handle: string };
    record: { text?: string; createdAt?: string };
    embed?: { external?: { uri?: string; title?: string } };
  };
}

/**
A person's own posts (reposts dropped). A post that shares a link is the link;
other posts point at the post itself.
*/
export function blueskyCandidates(feed: BlueskyFeedEntry[], source: string): Candidate[] {
  return feed.flatMap(({ reason, post }) => (reason ? [] : blueskyCandidate(post, source)));
}

const blueskyPostUrl = (post: BlueskyFeedEntry["post"]) =>
  `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split("/").at(-1)}`;

function blueskyCandidate(post: BlueskyFeedEntry["post"], source: string): Candidate[] {
  const text = (post.record.text ?? "").trim();
  const postUrl = blueskyPostUrl(post);
  const { uri = "", title = "" } = post.embed?.external ?? {};
  if (!text && !uri) return [];
  return [
    {
      url: uri || postUrl,
      title: title || plainText(text, 140),
      source,
      discussionUrl: postUrl,
      publishedAt: post.record.createdAt,
      snippet: plainText(text),
    },
  ];
}

export interface RedditPost {
  data: {
    title: string;
    url: string;
    permalink: string;
    score: number;
    num_comments: number;
    created_utc: number;
    is_self: boolean;
    selftext?: string;
    stickied?: boolean;
  };
}

export function redditCandidates(posts: RedditPost[], subreddit: string): Candidate[] {
  return posts.flatMap(({ data }) => {
    if (data.stickied) return [];
    const discussionUrl = `https://www.reddit.com${data.permalink}`;
    return [
      {
        url: data.is_self ? discussionUrl : data.url,
        title: decodeEntities(data.title),
        source: `r/${subreddit}`,
        detail: `${data.score} points · ${data.num_comments} comments`,
        discussionUrl,
        publishedAt: new Date(data.created_utc * 1000).toISOString(),
        snippet: data.selftext ? plainText(data.selftext) : undefined,
      },
    ];
  });
}

const TRACKING = /^(utm_\w+|ref|ref_src|source|fbclid|gclid|mc_cid|mc_eid)$/i;

/**
A URL in the form used to spot repeats: no tracking parameters, fragment,
`www.` or trailing slash.
*/
export function normalizeUrl(url: string): string {
  const parsed = URL.parse(url.trim());
  if (!parsed) return url.trim();
  parsed.hash = "";
  parsed.hostname = parsed.hostname.replace(/^www\./, "");
  // Copy the keys first: deleting while iterating the live list skips entries.
  const keys = Array.from(parsed.searchParams.keys());
  for (const key of keys) if (TRACKING.test(key)) parsed.searchParams.delete(key);
  parsed.pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  return parsed.toString().replace(/\/$/, "");
}

/**
Keeps one candidate per URL, merging where it was seen, and drops URLs that
already appeared in an edition or are older than `since`.
*/
export function mergeCandidates(candidates: Candidate[], seen: ReadonlySet<string>, since: Date): Candidate[] {
  const byUrl = new Map<string, Candidate>();
  for (const candidate of candidates) {
    const key = normalizeUrl(candidate.url);
    if (seen.has(key)) continue;
    if (candidate.publishedAt && Date.parse(candidate.publishedAt) < since.getTime()) continue;
    const existing = byUrl.get(key);
    if (!existing) {
      byUrl.set(key, { ...candidate });
      continue;
    }
    existing.source = [...new Set([...existing.source.split(" + "), candidate.source])].join(" + ");
    existing.detail = [...new Set([existing.detail, candidate.detail].filter(Boolean))].join("; ") || undefined;
    existing.follow ??= candidate.follow;
    existing.snippet ??= candidate.snippet;
  }
  return [...byUrl.values()];
}
