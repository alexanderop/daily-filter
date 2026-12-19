import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { berlinNow, daysUntil, inPersonEvents } from "@lib/conferences";
import { parseFeedback, weekOf } from "@lib/rules";
import { conferenceSchema, tasteLogSchema, type FeedbackLine } from "@lib/schema";
import { CONTENT_DIR, loadDir } from "./content";

/** A reader can rate an old edition today. Only the time of rating matters. */
export function recentScores(lines: FeedbackLine[], since: string) {
  const latest = new Map(lines.map(line => [line.item, line]));
  return [...latest.values()].filter(line => {
    const time = Date.parse(line.at);
    return Number.isFinite(time) && berlinNow(new Date(time)).day >= since;
  });
}

export async function reviewFor(day: string) {
  const [conferences, logs, feedback] = await Promise.all([
    loadDir("conferences", conferenceSchema), loadDir("taste-log", tasteLogSchema),
    readFile(join(CONTENT_DIR, "feedback.jsonl"), "utf8"),
  ]);
  const lastChange = logs.entries.at(-1)?.data;
  const calls = inPersonEvents(conferences.entries)
    .filter(({ data }) => data.cfp && data.cfp >= day && daysUntil(data.cfp, day) <= 7)
    .map(({ id, data }) => ({ id, name: data.name, deadline: data.cfp, url: data.cfpUrl ?? data.url }));
  return {
    day, weekly: weekOf(day) === day, calls, lastChange,
    scores: recentScores(parseFeedback(feedback).lines, lastChange?.date ?? ""),
  };
}
