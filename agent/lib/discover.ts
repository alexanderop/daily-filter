import type { Activity, ProfileLinks } from "@lib/schema";
import { decodeEntities } from "./parse";

/**
Pure helpers for `pnpm people:add`: read a personal website's HTML and find
its feed, social profiles and a one-line description.
*/

/** Paths to try when a page does not announce its feed. */
export const FEED_GUESSES = ["/rss.xml", "/feed.xml", "/atom.xml", "/index.xml", "/feed", "/rss", "/feed/"];

const attr = (tag: string, name: string) =>
  tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"))?.slice(1).find(Boolean);

/** Feeds announced with <link rel="alternate" type="application/rss+xml|atom+xml">. */
export function feedLinks(html: string, pageUrl: string): string[] {
  const urls = [...html.matchAll(/<link\b[^>]*>/gi)].flatMap(([tag]) => {
    const url = alternateFeed(tag, pageUrl);
    return url && !/comments/i.test(url) ? [url] : [];
  });
  return [...new Set(urls)];
}

function alternateFeed(tag: string, pageUrl: string): string | undefined {
  const isAlternate = /\balternate\b/i.test(attr(tag, "rel") ?? "");
  const isFeed = /(rss|atom)\+xml/i.test(attr(tag, "type") ?? "");
  const href = attr(tag, "href");
  if (!isAlternate || !isFeed || !href) return undefined;
  return URL.parse(decodeEntities(href), pageUrl)?.toString();
}

export const looksLikeFeed = (text: string): boolean => /<(rss|feed)\b/i.test(text.slice(0, 2000));

const GITHUB_RESERVED = new Set(["sponsors", "orgs", "topics", "features", "about", "login", "settings", "marketplace", "apps"]);

const mostCommon = (values: string[]): string | undefined => {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].toSorted((a, b) => b[1] - a[1])[0]?.[0];
};

/** Social handles linked from the page; the most-linked one wins per network. */
export function socialLinks(html: string): Omit<ProfileLinks, "website"> {
  const hrefs = [...html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map(match => decodeEntities(match[1]));
  const pick = (pattern: RegExp, skip: Set<string> = new Set()) =>
    mostCommon(
      hrefs.flatMap(href => {
        const handle = href.match(pattern)?.[1];
        return handle && !skip.has(handle.toLowerCase()) ? [handle] : [];
      })
    );
  const links = {
    github: pick(/^https?:\/\/(?:www\.)?github\.com\/([\w-]+)\/?$/i, GITHUB_RESERVED),
    bluesky: pick(/^https?:\/\/bsky\.app\/profile\/([\w.-]+)\/?$/i),
    youtube: pick(/^https?:\/\/(?:www\.)?youtube\.com\/(?:@|channel\/)([\w.-]+)\/?$/i),
    x: pick(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/(\w+)\/?$/i, new Set(["intent", "share", "home"])),
  };
  return Object.fromEntries(Object.entries(links).filter(([, value]) => value));
}

/** The page's own description (og:description, then description), one line. */
export function pageDescription(html: string): string {
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
  for (const key of ["og:description", "description"]) {
    const tag = metas.find(meta => (attr(meta, "property") ?? attr(meta, "name"))?.toLowerCase() === key);
    const content = tag && attr(tag, "content");
    if (content) return decodeEntities(content).replaceAll(/\s+/g, " ").trim();
  }
  return "";
}

export const slugify = (name: string): string =>
  name
    .normalize("NFKD")
    .replaceAll(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");

/**
Adds new entries to a person's activity, newest first: one entry per URL,
at most `limit` entries.
*/
export function mergeActivity(existing: Activity[], incoming: Activity[], limit = 10): Activity[] {
  const byKey = new Map<string, Activity>();
  for (const entry of [...existing, ...incoming]) {
    const key = entry.url ?? `${entry.date} ${entry.text}`;
    if (!byKey.has(key)) byKey.set(key, entry);
  }
  return [...byKey.values()].toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}
