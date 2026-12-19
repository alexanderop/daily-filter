/**
Last step before the agent commits: every content file parses with the site's
schemas and every edition follows the rules (at most ten items, no repeats,
no broken references). Exits 1 with a list of problems otherwise.
*/
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { allEditionProblems, parseFeedback } from "@lib/rules";
import { editionSchema, itemSchema, personSchema, tasteLogSchema, topicSchema, type Item } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { CONTENT_DIR, loadDir, type Loaded } from "./lib/content";

export async function contentProblems(): Promise<string[]> {
  const [editions, items, people, topics, tasteLog] = await Promise.all([
    loadDir("editions", editionSchema),
    loadDir("items", itemSchema),
    loadDir("people", personSchema),
    loadDir("topics", topicSchema),
    loadDir("taste-log", tasteLogSchema),
  ]);
  const problems = [editions, items, people, topics, tasteLog].flatMap(result => result.problems);
  const follows = new Set([...people.entries, ...topics.entries].map(entry => entry.id));
  const topicIds = new Set(topics.entries.map(entry => entry.id));
  const itemData = new Map(items.entries.map(entry => [entry.id, entry.data]));

  problems.push(...allEditionProblems(editions.entries.map(entry => entry.data), itemData, follows));
  for (const { id, data } of editions.entries) {
    if (id !== data.date) problems.push(`content/editions/${id}.md: file name must be its date (${data.date})`);
  }
  problems.push(...items.entries.flatMap(entry => itemProblems(entry, follows, topicIds)));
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
