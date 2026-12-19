import type { Conference } from "./schema";

export type EventEntry = { id: string; data: Conference };

export function beenThere(event: EventEntry, attended: readonly string[]) {
  return Boolean(event.data.appearances?.length) || attended.includes(event.id);
}

export function inPersonEvents(events: EventEntry[], attended: readonly string[] = []) {
  return events.filter(event => event.data.place !== "Online" && !(event.data.community && beenThere(event, attended)));
}

export const regions = ["all", "europe", "usa"] as const;
export type Region = (typeof regions)[number];

// Venue labels end with a country. Keep unknown locations and other continents in All regions.
const europeanCountries = new Set([
  "Albania", "Andorra", "Austria", "Belarus", "Belgium", "Bosnia and Herzegovina", "Bulgaria",
  "Croatia", "Cyprus", "Czechia", "Czech Republic", "Denmark", "Estonia", "Finland", "France",
  "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy", "Kosovo", "Latvia", "Liechtenstein",
  "Lithuania", "Luxembourg", "Malta", "Moldova", "Monaco", "Montenegro", "Netherlands",
  "North Macedonia", "Norway", "Poland", "Portugal", "Romania", "San Marino", "Serbia", "Slovakia",
  "Slovenia", "Spain", "Sweden", "Switzerland", "UK", "United Kingdom", "Ukraine", "Vatican City",
]);

export function inRegion(events: EventEntry[], region: Region) {
  if (region === "all") return events;
  return events.filter(({ data }) => {
    const country = data.place.slice(data.place.lastIndexOf(",") + 1).trim();
    if (region === "usa") return ["USA", "US", "United States", "United States of America"].includes(country);
    return europeanCountries.has(country) || country === "European city unannounced";
  });
}

export const states = ["open", "unknown", "closed", "past"] as const;
export type CallState = (typeof states)[number];
export const headings = {
  open: "Open calls for papers",
  unknown: "Calls to check",
  closed: "Closed calls",
  past: "Past events",
};

const berlin = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function berlinNow(now = new Date()) {
  const [day, time] = berlin.format(now).split(" ");
  return { day, time };
}

// Both fields are zero-padded. Dates without a time stay open through that day.
const cutoff = (event: Conference) => `${event.cfp ?? "TBA"} ${event.cfpTime ?? "24:00"}`;

export function deadlineText(event: Conference) {
  if (!event.cfp) return "";
  const time = event.cfpTime === "24:00" ? "midnight" : event.cfpTime;
  return dateRange(event.cfp) + (time ? " · " + time : "");
}

export function callState(event: Conference, today: string, time = "00:00"): CallState {
  const end = event.end ?? event.start;
  if (end && end < today) return "past";
  if (event.cfp && cutoff(event) <= `${today} ${time}`) return "closed";
  return confirmedOpen(event, today) ? "open" : "unknown";
}

function confirmedOpen(event: Conference, today: string) {
  if (event.cfpOpens && event.cfpOpens > today) return false;
  if (!event.cfpUrl || !event.cfpOpenAsOf || event.cfpOpenAsOf > today) return false;
  // A submission link can outlive a call. Recheck undated calls weekly.
  return Boolean(event.cfp) || daysUntil(today, event.cfpOpenAsOf) <= 7;
}

export function groupConferences(list: EventEntry[], today: string, time = "00:00") {
  const groups: Record<CallState, EventEntry[]> = { open: [], unknown: [], closed: [], past: [] };
  for (const event of list) groups[callState(event.data, today, time)].push(event);
  const byStart = (a: EventEntry, b: EventEntry) =>
    (a.data.start ?? "TBA").localeCompare(b.data.start ?? "TBA") || a.data.name.localeCompare(b.data.name);
  groups.open.sort((a, b) => cutoff(a.data).localeCompare(cutoff(b.data)) || byStart(a, b));
  groups.unknown.sort(byStart);
  groups.closed.sort(byStart);
  groups.past.sort((a, b) => byStart(b, a));
  return groups;
}

export function eventDates(event: Conference) {
  if (event.schedule) return event.schedule;
  if (!event.start) return "Dates TBA";
  return dateRange(event.start, event.end) + (event.verified ? "" : " (unconfirmed)");
}

export function deadlineLabel(event: Conference, state: CallState, today: string) {
  if (state === "past") return "Past event";
  if (state === "closed" && event.cfp) return "Closed " + dateRange(event.cfp);
  if (event.cfpOpens && event.cfpOpens > today) return "Opens " + dateRange(event.cfpOpens);
  if (state === "unknown") return event.cfp ? "Check deadline · " + dateRange(event.cfp) : "CFP unknown";
  return event.cfp ? countdown(daysUntil(event.cfp, today)) : "No deadline listed";
}

function countdown(days: number) {
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  return days + " days left";
}

/** "12 Apr 2027" or "21–25 May 2027" or "30 Dec 2026 – 2 Jan 2027". */
const day = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));

export function dateRange(start: string, end = start): string {
  if (start === end) return day(start, { day: "numeric", month: "short", year: "numeric" });
  if (start.slice(0, 7) === end.slice(0, 7))
    return `${day(start, { day: "numeric" })}–${day(end, { day: "numeric", month: "short", year: "numeric" })}`;
  return `${day(start, { day: "numeric", month: "short" })} – ${day(end, { day: "numeric", month: "short", year: "numeric" })}`;
}

/** Whole days from `today` until `date`. */
export const daysUntil = (date: string, today: string): number =>
  Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
