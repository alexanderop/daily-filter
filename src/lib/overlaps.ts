import { daysUntil, type EventEntry } from "./conferences";

export type Overlap = { start: string; end: string; entries: EventEntry[] };

function upcomingDays({ start, end, eventDays }: EventEntry["data"], today: string) {
  if (eventDays) return eventDays.filter(day => !day.onlineOnly && day.date >= today).map(day => day.date);
  if (!start) return [];
  const first = start < today ? today : start;
  const last = Date.parse(end ?? start);
  const days = [];
  for (let time = Date.parse(first); time <= last; time += 86_400_000) {
    days.push(new Date(time).toISOString().slice(0, 10));
  }
  return days;
}

function sameLineup(a: EventEntry[], b: EventEntry[]) {
  return a.length === b.length && a.every((event, i) => event.id === b[i].id);
}

// Compare local calendar dates across the entire catalog, independent of CFP status.
export function findOverlaps(events: EventEntry[], today: string): Overlap[] {
  const calendar = new Map<string, EventEntry[]>();
  for (const event of events.toSorted((a, b) => a.data.name.localeCompare(b.data.name))) {
    for (const date of upcomingDays(event.data, today)) {
      const entries = calendar.get(date) ?? [];
      entries.push(event);
      calendar.set(date, entries);
    }
  }

  const ranges: Overlap[] = [];
  for (const [date, entries] of [...calendar].toSorted(([a], [b]) => a.localeCompare(b))) {
    if (entries.length < 2) continue;
    const previous = ranges.at(-1);
    if (previous && daysUntil(date, previous.end) === 1 && sameLineup(previous.entries, entries)) {
      previous.end = date;
    } else {
      ranges.push({ start: date, end: date, entries });
    }
  }
  return ranges;
}

export function appearanceLabel(event: EventEntry) {
  return event.data.name + (event.data.verified ? "" : " (tentative)");
}
