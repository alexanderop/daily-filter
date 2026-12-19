/**
Follow someone new: pnpm people:add "Name" https://their.site
Finds their RSS or Atom feed, GitHub, Bluesky, YouTube and X from the
website, saves their avatar, adds their newest posts as activity and writes
content/people/<id>.md. Check the file afterwards and shorten the bio.
*/
import { access, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { stringify } from "yaml";
import { personSchema, type Activity, type Feed } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { saveAvatar } from "./lib/avatar-file";
import { CONTENT_DIR } from "./lib/content";
import { FEED_GUESSES, feedLinks, looksLikeFeed, pageDescription, slugify, socialLinks } from "./lib/discover";
import { parseFeed } from "./lib/parse";

const USER_AGENT = "daily-filter/0.1 (personal reading digest)";
const [name, website] = process.argv.slice(2);
if (!name || !website || !URL.canParse(website)) {
  console.error('Usage: pnpm people:add "Full Name" https://their.site');
  process.exit(1);
}

async function get(url: string): Promise<string | null> {
  const [failed, response] = await tryCatch(
    fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(15_000) })
  );
  return failed || !response.ok ? null : response.text();
}

/** The announced feed if it parses, else the first common path that does. */
async function findFeed(html: string): Promise<{ url: string; posts: ReturnType<typeof parseFeed> } | null> {
  const candidates = [...feedLinks(html, website), ...FEED_GUESSES.map(path => new URL(path, website).toString())];
  for (const url of new Set(candidates)) {
    const text = await get(url);
    if (!text || !looksLikeFeed(text)) continue;
    const posts = parseFeed(text);
    if (posts.length) return { url, posts };
  }
  return null;
}

const id = slugify(name);
const file = join(CONTENT_DIR, "people", `${id}.md`);
const [missing] = await tryCatch(access(file));
if (!missing) {
  console.error(`content/people/${id}.md already exists.`);
  process.exit(1);
}

const html = (await get(website)) ?? "";
if (!html) console.log(`! Could not load ${website}; only the name and website are saved.`);
const links = { website, ...socialLinks(html) };
const feed = await findFeed(html);

const feeds: Feed[] = [];
if (feed) feeds.push({ kind: "rss", url: feed.url });
if (links.bluesky) feeds.push({ kind: "bluesky", handle: links.bluesky });
feeds.push({ kind: "hn-search", query: name });

const activity: Activity[] = (feed?.posts ?? []).slice(0, 5).flatMap(post =>
  post.publishedAt ? [{ date: post.publishedAt.slice(0, 10), text: post.title, kind: "post", url: post.url }] : []
);
const bio = pageDescription(html).slice(0, 240);
const person = personSchema.parse({ name, bio, links, feeds, now: "", activity });

await writeFile(file, `---\n${stringify(person, { lineWidth: 0 }).trimEnd()}\n---\n`);
console.log(`Wrote content/people/${id}.md`);
console.log(`  feed:    ${feed ? `${feed.url} (${feed.posts.length} posts)` : "none found; add one under feeds if they have it"}`);
for (const [network, handle] of Object.entries(links)) if (network !== "website") console.log(`  ${network.padEnd(8)} ${handle}`);
console.log(`  bio:     ${bio || "(empty; write one or two sentences)"}`);
console.log(`  ${await saveAvatar(id, links)}`);
