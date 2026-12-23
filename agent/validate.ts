/**
Last step before the agent commits: every content file parses with the site's
schemas and every edition follows the rules (at most ten items, no repeats,
no broken references). Exits 1 with a list of problems otherwise.
*/
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { allEditionProblems, bookProblems, parseFeedback } from "@lib/rules";
import { captureProblems } from "@lib/knowledge";
import { captureSchema, conferenceSchema, editionSchema, itemSchema, personSchema, tasteLogSchema, topicSchema, type Item, type MyPost } from "@lib/schema";
import { z } from "zod";
import { tryCatch } from "@utils/tryCatch";
import { CONTENT_DIR, loadDir, type Loaded } from "./lib/content";

export async function contentProblems(): Promise<string[]> {
  const [editions, items, people, topics, tasteLog, captures] = await Promise.all([
    loadDir("editions", editionSchema),
    loadDir("items", itemSchema),
    loadDir("people", personSchema),
    loadDir("topics", topicSchema),
    loadDir("taste-log", tasteLogSchema),
    loadDir("captures", captureSchema),
  ]);
  const problems = [editions, items, people, topics, tasteLog, captures].flatMap(result => result.problems);
  const follows = new Set([...people.entries, ...topics.entries].map(entry => entry.id));
  const topicIds = new Set(topics.entries.map(entry => entry.id));
  const itemData = new Map(items.entries.map(entry => [entry.id, entry.data]));

  problems.push(...allEditionProblems(editions.entries.map(entry => entry.data), itemData, follows));
  for (const { id, data } of editions.entries) {
    if (id !== data.date) problems.push(`content/editions/${id}.md: file name must be its date (${data.date})`);
  }
  const peopleIds = new Set(people.entries.map(person => person.id));
  problems.push(...captureProblems(captures.entries, peopleIds, topicIds));
  for (const { id, data } of items.entries) {
    problems.push(...bookProblems(data, peopleIds).map(problem => `items/${id}: ${problem}`));
  }
  problems.push(...items.entries.flatMap(entry => itemProblems(entry, follows, topicIds)));
  problems.push(...(await myPostProblems(items.entries.map(({ id, data }) => ({ file: `items/${id}`, posts: data.myPosts })))));
  problems.push(...(await conferenceProblems(topicIds)));
  problems.push(...(await fileProblems()));
  return problems;
}

function itemProblems({ id, data, body }: Loaded<Item>, follows: Set<string>, topicIds: Set<string>): string[] {
  const where = `content/items/${id}.md`;
  return [
    ...(data.person && !follows.has(data.person) ? [`${where}: person ${data.person} has no file`] : []),
    ...data.topics.filter(topic => !topicIds.has(topic)).map(topic => `${where}: topic ${topic} has no file`),
    ...(body.trim() ? [] : [`${where}: the summary (body) is empty`]),
  ];
}

/**
Every linked post must be one of the reader's real posts. The list comes from
.cache/my-posts.json, written by pnpm agent:collect; without it, only the
schema's alexop.dev/posts/ prefix is checked.
*/
async function myPostProblems(items: { file: string; posts: MyPost[] }[]): Promise<string[]> {
  const [missing, text] = await tryCatch(readFile(join(CONTENT_DIR, "..", ".cache", "my-posts.json"), "utf8"));
  if (missing) return [];
  const known = new Set(z.array(z.object({ url: z.string() })).parse(JSON.parse(text)).map(post => post.url));
  return items.flatMap(({ file, posts }) =>
    posts
      .filter(post => !known.has(post.url))
      .map(post => `content/${file}.md: ${post.url} is not one of the reader's posts in alexop.dev/llms.txt`)
  );
}

async function conferenceProblems(topicIds: Set<string>): Promise<string[]> {
  const { entries, problems } = await loadDir("conferences", conferenceSchema);
  problems.push(...(await myPostProblems(entries.flatMap(({ id, data }) =>
    data.pitch ? [{ file: `conferences/${id}`, posts: [data.pitch.post] }] : []
  ))));
  for (const { id, data } of entries) {
    const where = `content/conferences/${id}.md`;
    if (data.start && data.end && data.end < data.start) problems.push(`${where}: ends before it starts`);
    if (data.end && !data.start) problems.push(`${where}: has an end date but no start date`);
    if (data.channel && !topicIds.has(data.channel)) problems.push(`${where}: channel ${data.channel} is not in topics/`);
  }
  return problems;
}

async function fileProblems(): Promise<string[]> {
  const problems: string[] = [];
  const [missingFeedback, feedback] = await tryCatch(readFile(join(CONTENT_DIR, "feedback.jsonl"), "utf8"));
  if (!missingFeedback) {
    const { invalid } = parseFeedback(feedback);
    if (invalid.length) problems.push(`content/feedback.jsonl: unreadable lines ${invalid.join(", ")}`);
  }
  const [missingTaste, taste] = await tryCatch(readFile(join(CONTENT_DIR, "taste.md"), "utf8"));
  if (missingTaste) problems.push("content/taste.md is missing");
  if (taste && /^# /m.test(taste)) problems.push("content/taste.md: use ## headings; the Taste page already has the title");
  return problems;
}

const problems = await contentProblems();
if (problems.length) {
  console.error(`Content has ${problems.length} problem${problems.length === 1 ? "" : "s"}:`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("Content is valid.");
