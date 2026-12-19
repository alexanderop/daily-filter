/**
Step 1 of the daily run: fetch every source and write .cache/candidates.json.
The agent then reads that file instead of browsing, which keeps the run cheap
and repeatable. Usage: pnpm agent:collect [--hours 36]
*/
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { berlinNow } from "@lib/conferences";
import { normalizeUrl } from "@lib/links";
import { z } from "zod";
import { editionSchema, itemSchema, personSchema, topicSchema, type Activity, type Feed } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { CONTENT_DIR, loadDir, setFrontmatterField } from "./lib/content";
import { reviewFor } from "./lib/review";
import { mergeActivity } from "./lib/discover";
import { MY_POSTS_SOURCE, parseMyPosts } from "./lib/my-posts";
import {
  alwaysUpdates,
  blueskyCandidates,
  hnCandidates,
  mergeCandidates,
  parseFeed,
  redditCandidates,
  type BlueskyFeedEntry,
  type Candidate,
  type HnHit,
  type RedditPost,
} from "./lib/parse";

const USER_AGENT = "daily-filter/0.1 (personal reading digest)";
const TIMEOUT_MS = 15_000;
const CONCURRENCY = 6;

const sourcesFile = z.object({
  windowHours: z.number().positive(),
  hackerNews: z.object({ frontPage: z.boolean(), minPoints: z.number() }),
  subreddits: z.array(z.string()),
});

interface Job {
  label: string;
  run: () => Promise<Candidate[]>;
}

async function getText(url: string, init: RequestInit = {}): Promise<string> {
  const response = await fetch(url, {
    ...init,
    headers: { "User-Agent": USER_AGENT, ...init.headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  return response.text();
}

const getJson = async (url: string, init?: RequestInit): Promise<unknown> => JSON.parse(await getText(url, init));

const hnSearch = (params: Record<string, string>) =>
  `https://hn.algolia.com/api/v1/search?${new URLSearchParams({ hitsPerPage: "60", ...params })}`;

const hits = (body: unknown) => z.object({ hits: z.array(z.custom<HnHit>()) }).parse(body).hits;

let redditToken: Promise<string | null> | undefined;

/** Reddit refuses anonymous API calls; an app-only OAuth token works. */
function reddit(): Promise<string | null> {
  redditToken ??= (async () => {
    const id = process.env.REDDIT_CLIENT_ID;
    const secret = process.env.REDDIT_CLIENT_SECRET;
    if (!id || !secret) return null;
    const body = await getJson("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    return z.object({ access_token: z.string() }).parse(body).access_token;
  })();
  return redditToken;
}

async function redditTop(subreddit: string): Promise<Candidate[]> {
  const token = await reddit();
  if (!token) throw new Error("skipped: set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET");
  const body = await getJson(`https://oauth.reddit.com/r/${subreddit}/top?t=day&limit=25`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const posts = z.object({ data: z.object({ children: z.array(z.custom<RedditPost>()) }) }).parse(body);
  return redditCandidates(posts.data.children, subreddit);
}

function feedJob(feed: Feed, name: string, since: Date): Job {
  const unix = String(Math.floor(since.getTime() / 1000));
  if (feed.kind === "rss")
    return {
      label: `${name} (RSS)`,
      run: async () =>
        parseFeed(await getText(feed.url), feed.excludeTitlePrefixes)
          .map(entry => ({ ...entry, source: `${name} (RSS)` })),
    };
  if (feed.kind === "bluesky")
    return {
      label: `${name} (Bluesky)`,
      run: async () => {
        const url = `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?${new URLSearchParams({ actor: feed.handle, limit: "30", filter: "posts_no_replies" })}`;
        const body = z.object({ feed: z.array(z.custom<BlueskyFeedEntry>()) }).parse(await getJson(url));
        return blueskyCandidates(body.feed, `${name} (Bluesky)`);
      },
    };
  if (feed.kind === "reddit") return { label: `r/${feed.subreddit}`, run: () => redditTop(feed.subreddit) };
  return {
    label: `HN mentions: ${feed.query}`,
    run: async () =>
      hnCandidates(
        hits(await getJson(hnSearch({ query: `"${feed.query}"`, tags: "story", numericFilters: `created_at_i>${unix}` }))),
        `HN mention of ${name}`
      ),
  };
}

async function runAll(jobs: Job[]) {
  const results: { label: string; candidates: Candidate[]; error?: string }[] = [];
  const queue = jobs.entries();
  const worker = async () => {
    for (const [index, job] of queue) {
      const [error, candidates] = await tryCatch(job.run());
      results[index] = { label: job.label, candidates: candidates ?? [], error: error?.message };
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return results;
}

const feedKind = (url: string, followKind: string) => {
  if (followKind === "podcast") return "episode";
  if (/github\.com\/.+\/releases\.atom$/.test(url)) return "release";
  return /youtube\.com\/feeds\//.test(url) ? "video" : "post";
};

/** The five newest dated posts of one feed, as activity entries. */
function toActivity(found: Candidate[], feedUrl: string, followKind: string): Activity[] {
  const kind = feedKind(feedUrl, followKind);
  return found
    .flatMap(post => (post.publishedAt ? [{ date: berlinNow(new Date(post.publishedAt)).day, text: post.title, kind, url: post.url }] : []))
    .toSorted((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
}

/**
Every new RSS post lands in its person's or topic's activity automatically, so
cards stay current even when the agent writes nothing. Returns updated ids.
*/
async function recordFeedPosts(feedPosts: Map<string, { dir: "people" | "topics"; activity: Activity[]; posts: Activity[] }>) {
  const updated: string[] = [];
  for (const [id, { dir, activity, posts }] of feedPosts) {
    const merged = mergeActivity(activity, posts);
    if (JSON.stringify(merged) === JSON.stringify(activity)) continue;
    await setFrontmatterField(dir, id, "activity", merged);
    updated.push(id);
  }
  return updated;
}

/** The reader's own posts, so "why" lines can link the post an item builds on. */
async function saveMyPosts(): Promise<number> {
  const [failed, llmsTxt] = await tryCatch(getText(MY_POSTS_SOURCE));
  const posts = failed ? [] : parseMyPosts(llmsTxt);
  if (posts.length) await writeFile(join(CONTENT_DIR, "..", ".cache", "my-posts.json"), `${JSON.stringify(posts, null, 2)}\n`);
  return posts.length;
}

async function main() {
  const flag = process.argv.indexOf("--hours");
  const config = sourcesFile.parse(JSON.parse(await readFile(join(import.meta.dirname, "sources.json"), "utf8")));
  const hours = flag > -1 ? Number(process.argv[flag + 1]) : config.windowHours;
  const since = new Date(Date.now() - hours * 3_600_000);
  const unix = String(Math.floor(since.getTime() / 1000));

  const [people, topics, items, editions] = await Promise.all([
    loadDir("people", personSchema),
    loadDir("topics", topicSchema),
    loadDir("items", itemSchema),
    loadDir("editions", editionSchema),
  ]);
  const seen = new Set(items.entries.map(item => normalizeUrl(item.data.url)));
  const previous = new Set(editions.entries.flatMap(({ data }) =>
    data.following.flatMap(entry => entry.url ? [normalizeUrl(entry.url)] : [])
  ));

  let outsideWindow = 0;
  const jobs: Job[] = [];
  if (config.hackerNews.frontPage)
    jobs.push({ label: "HN front page", run: async () => hnCandidates(hits(await getJson(hnSearch({ tags: "front_page" })))) });
  jobs.push({
    label: "HN top stories",
    run: async () =>
      hnCandidates(
        hits(await getJson(hnSearch({ tags: "story", numericFilters: `points>${config.hackerNews.minPoints},created_at_i>${unix}` })))
      ),
  });
  for (const subreddit of config.subreddits) jobs.push({ label: `r/${subreddit}`, run: () => redditTop(subreddit) });

  const follows = [
    ...people.entries.map(entry => ({ entry, kind: "person" as const, always: false })),
    ...topics.entries.map(entry => ({ entry, kind: entry.data.kind, always: entry.data.always })),
  ];
  // Posts from followed RSS feeds, kept regardless of the window, for activity.
  const feedPosts = new Map<string, { dir: "people" | "topics"; activity: Activity[]; posts: Activity[] }>();
  for (const { entry, kind, always } of follows) {
    const posts: Activity[] = [];
    feedPosts.set(entry.id, { dir: kind === "person" ? "people" : "topics", activity: entry.data.activity, posts });
    for (const feed of entry.data.feeds) {
      const job = feedJob(feed, entry.data.name, since);
      jobs.push({
        label: job.label,
        run: async () => {
          const found = await job.run();
          if (feed.kind === "rss") feedPosts.get(entry.id)?.posts.push(...toActivity(found, feed.url, kind));
          const eligible = always ? alwaysUpdates(found, previous, since) : found;
          outsideWindow += found.length - eligible.length;
          return eligible.map(candidate => ({ ...candidate, follow: { kind, ref: entry.id, always } }));
        },
      });
    }
  }

  const results = await runAll(jobs);
  const updated = await recordFeedPosts(feedPosts);
  const candidates = mergeCandidates(results.flatMap(result => result.candidates), seen, since);
  const now = new Date();
  const review = await reviewFor(berlinNow(now).day);
  const output = {
    generatedAt: now.toISOString(),
    review,
    since: since.toISOString(),
    scanned: results.reduce((sum, result) => sum + result.candidates.length, outsideWindow),
    sourceCount: results.filter(result => !result.error).length,
    errors: results.filter(result => result.error).map(({ label, error }) => ({ source: label, error })),
    candidates,
  };
  await mkdir(join(CONTENT_DIR, "..", ".cache"), { recursive: true });
  const myPostCount = await saveMyPosts();
  await writeFile(join(CONTENT_DIR, "..", ".cache", "candidates.json"), `${JSON.stringify(output, null, 2)}\n`);

  report(output, updated, myPostCount, [...people.problems, ...topics.problems, ...items.problems, ...editions.problems]);
  console.log(`Write .cache/selection-${review.day}.json, then run pnpm agent:finish.`);
}

interface Output {
  since: string;
  scanned: number;
  sourceCount: number;
  errors: { source: string; error?: string }[];
  candidates: Candidate[];
}

function report(output: Output, updated: string[], myPostCount: number, problems: string[]) {
  const fromFollows = output.candidates.filter(candidate => candidate.follow).length;
  console.log(`Scanned ${output.scanned} links from ${output.sourceCount} sources since ${output.since}.`);
  console.log(`${output.candidates.length} new candidates (${fromFollows} from follows) → .cache/candidates.json`);
  if (updated.length) console.log(`New feed posts added to activity: ${updated.join(", ")}`);
  console.log(myPostCount ? `${myPostCount} of the reader's posts → .cache/my-posts.json` : `  ! Could not read ${MY_POSTS_SOURCE}`);
  for (const { source, error } of output.errors) console.log(`  ! ${source}: ${error}`);
  for (const problem of problems) console.log(`  ! ${problem}`);
}

await main();
