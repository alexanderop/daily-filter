/**
Score an edition from the terminal: pnpm rate [YYYY-MM-DD]
Appends one line per score to content/feedback.jsonl. Commit and push it, and
the next morning's run learns from it.
*/
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { appendFeedback, latestRatings, parseFeedback } from "@lib/rules";
import { editionSchema, itemSchema, type Rating } from "@lib/schema";
import { tryCatch } from "@utils/tryCatch";
import { CONTENT_DIR, loadDir } from "./lib/content";
import { parseScoreAnswer } from "./lib/score";

const FEEDBACK = join(CONTENT_DIR, "feedback.jsonl");

const [editions, items] = await Promise.all([loadDir("editions", editionSchema), loadDir("items", itemSchema)]);
const wanted = process.argv[2];
const edition = wanted
  ? editions.entries.find(entry => entry.data.date === wanted)
  : editions.entries.toSorted((a, b) => b.data.date.localeCompare(a.data.date))[0];
if (!edition) {
  console.error(wanted ? `No edition for ${wanted}.` : "No editions yet.");
  process.exit(1);
}

const [, existing] = await tryCatch(readFile(FEEDBACK, "utf8"));
const previous = latestRatings(parseFeedback(existing ?? "").lines);
const byId = new Map(items.entries.map(entry => [entry.id, entry.data]));
const ids = edition.data.sections.flatMap(section => section.items);

console.log(`Scoring ${edition.data.date}: 0 skip it … 10 must read. Enter skips, q stops.\n`);
const prompt = createInterface({ input: process.stdin });
const lines = prompt[Symbol.asyncIterator]();

/** Next typed line, or null when input ends (Ctrl-D or the end of a pipe). */
async function question(text: string): Promise<string | null> {
  process.stdout.write(text);
  const next = await lines.next();
  return next.done ? null : next.value;
}
const scores: { item: string; rating: Rating }[] = [];

/** Prints the item and returns the prompt to show for it. */
function introduce(id: string, index: number): string {
  const item = byId.get(id);
  const before = previous.get(id);
  console.log(`${index + 1}. ${item?.title ?? id}\n   ${item?.url ?? ""}`);
  return `   score${before === undefined ? "" : ` (now ${before})`}: `;
}

async function ask(id: string, index: number): Promise<"next" | "quit"> {
  const text = introduce(id, index);
  for (;;) {
    const line = await question(text);
    const answer = line === null ? ({ kind: "quit" } as const) : parseScoreAnswer(line);
    if (answer.kind === "quit") return "quit";
    if (answer.kind === "skip") return "next";
    if (answer.kind === "score") {
      scores.push({ item: id, rating: answer.value });
      return "next";
    }
    console.log("   Type a whole number from 0 to 10, Enter to skip, or q.");
  }
}

for (const [index, id] of ids.entries()) {
  if ((await ask(id, index)) === "quit") break;
}
prompt.close();

if (scores.length === 0) {
  console.log("\nNothing scored.");
  process.exit(0);
}
await writeFile(FEEDBACK, appendFeedback(existing ?? "", scores, edition.data.date, new Date().toISOString()));
console.log(`\nSaved ${scores.length} score${scores.length === 1 ? "" : "s"} to content/feedback.jsonl. To share them with the agent:`);
console.log(`  git add content/feedback.jsonl && git commit -m "feedback: rate ${edition.data.date}" && git push`);
