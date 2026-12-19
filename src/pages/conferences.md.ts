import type { Conference } from "@lib/schema";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { appearanceLabel, findOverlaps, type Overlap } from "@lib/overlaps";
import { berlinNow, dateRange, deadlineLabel, eventDates, groupConferences, headings, inPersonEvents, states } from "@lib/conferences";

function deadline(event: Conference) {
  if (!event.cfp) return "no deadline listed";
  return event.cfpTime ? `${event.cfp} ${event.cfpTime}` : event.cfp;
}

function describe(event: Conference) {
  const title = event.url ? `[${event.name}](${event.url})` : event.name;
  const place = event.schedule ? "" : ` · ${event.place}`;
  return `- ${title} — ${eventDates(event)}${place} · ${event.focus.join(", ")}`;
}

function overlapSection(overlaps: Overlap[]) {
  if (!overlaps.length) return [];
  return [
    "## Date overlaps", "", "In-person dates only. Meetups with past appearances are excluded. Talk times may differ.", "",
    ...overlaps.map(({ start, end, entries }) => `- ${dateRange(start, end)} · ${entries.map(appearanceLabel).join(" · ")}`),
    "",
  ];
}

export const GET: APIRoute = async () => {
  const { day: today, time } = berlinNow();
  const catalog = inPersonEvents(await getCollection("conferences"));
  const events = groupConferences(catalog, today, time);
  const lines = ["# Conferences", "", `Snapshot for ${today} at ${time}. All deadlines use Europe/Berlin time. Recheck deadlines with organizers.`, ""];
  for (const state of states) {
    if (!events[state].length) continue;
    lines.push(`## ${headings[state]}`, "");
    for (const { data } of events[state]) {
      lines.push(describe(data));
      if (state === "open") {
        lines.push(`  - [Apply](${data.cfpUrl}) · ${deadline(data)} · checked ${data.cfpOpenAsOf}`);
        if (data.pitch) lines.push(`  - ${data.pitch.idea} [${data.pitch.post.title}](${data.pitch.post.url})`);
      } else {
        lines.push(`  - ${deadlineLabel(data, state, today)}`);
      }
      if (data.notice) lines.push(`  - ${data.notice}`);
      for (const talk of data.appearances ?? []) lines.push(`  - Spoke ${talk.date} · [${talk.title}](${talk.url})`);
    }
    lines.push("");
  }
  lines.push(...overlapSection(findOverlaps(catalog, today)));
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
