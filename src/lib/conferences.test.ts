import { findOverlaps } from "./overlaps";
import { expect, it } from "vitest";
import { berlinNow, callState, deadlineLabel, dateRange, daysUntil, groupConferences, inPersonEvents, inRegion } from "./conferences";
import { conferenceSchema, type Conference } from "./schema";

const conf = (id: string, data: Partial<Conference>) => ({
  id,
  data: { name: id, place: "Somewhere", online: false, focus: [], verified: false, ...data },
});

const ids = (list: { id: string }[]) => list.map(c => c.id);

it("sorts open calls by deadline and separates unknown calls, closed calls and past events", () => {
  const today = "2026-12-19";
  const active = { cfpOpenAsOf: today, cfpUrl: "https://example.org/cfp" };
  const groups = groupConferences(
    [
      conf("later", { ...active, start: "2027-05-21", end: "2027-05-25", cfp: "2027-03-01" }),
      conf("soon", { ...active, start: "2027-03-16", cfp: "2026-12-20" }),
      conf("cfp-closed", { start: "2027-04-12", cfp: "2026-11-30" }),
      conf("running", { start: "2026-12-18", end: "2026-12-20" }),
      conf("over", { start: "2026-10-01", end: "2026-10-02" }),
      conf("tba", {}),
    ],
    today
  );
  expect(ids(groups.open)).toEqual(["soon", "later"]);
  expect(ids(groups.closed)).toEqual(["cfp-closed"]);
  expect(ids(groups.unknown)).toEqual(["running", "tba"]);
  expect(ids(groups.past)).toEqual(["over"]);
});

it("formats date ranges and counts days left", () => {
  expect(dateRange("2027-04-12")).toBe("12 Apr 2027");
  expect(dateRange("2027-05-21", "2027-05-25")).toBe("21–25 May 2027");
  expect(dateRange("2026-12-30", "2027-01-02")).toBe("30 Dec – 2 Jan 2027");
  expect(daysUntil("2026-12-20", "2026-12-19")).toBe(1);
});

it("uses the current Berlin day, including the closing day, even before event dates are set", () => {
  const { day: today } = berlinNow(new Date("2026-12-19T23:10:00Z"));
  expect(today).toBe("2026-12-20");
  const { data } = conf("talk", { cfpOpenAsOf: "2026-12-01", cfpUrl: "https://example.org", cfp: today });
  expect(callState(data, today)).toBe("open");
  expect(deadlineLabel(data, "open", today)).toBe("Closes today");
  expect(callState(data, "2026-12-21")).toBe("closed");
  expect(callState({ ...data, start: "2026-12-18" }, today)).toBe("past");
});

it("requires evidence and expires a call with no closing date after a week", () => {
  const { data } = conf("talk", { cfpOpenAsOf: "2026-12-19", cfpUrl: "https://example.org" });
  expect(callState(data, "2026-12-26")).toBe("open");
  expect(callState(data, "2026-12-27")).toBe("unknown");
  expect(callState({ ...data, cfpOpens: "2027-01-02" }, "2026-12-20")).toBe("unknown");
  expect(callState(conf("tba", { verified: true, cfp: "2027-02-02" }).data, "2026-12-19")).toBe("unknown");
});

it("orders same-day calls by Berlin cutoff and removes expired links before the next build", () => {
  const today = "2026-12-20";
  const active = { cfp: today, cfpOpenAsOf: "2026-12-19", cfpUrl: "https://example.org" };
  const events = [
    conf("midnight", { ...active, cfpTime: "24:00" }),
    conf("rome", { ...active, cfpTime: "23:59" }),
    conf("riga", { ...active, cfpTime: "22:59" }),
  ];
  expect(ids(groupConferences(events, today, "22:58").open)).toEqual(["riga", "rome", "midnight"]);
  expect(ids(groupConferences(events, today, "22:59").open)).toEqual(["rome", "midnight"]);
  expect(ids(groupConferences(events, today, "23:59").open)).toEqual(["midnight"]);
  expect(groupConferences(events, "2026-12-21").open).toHaveLength(0);
  expect(berlinNow(new Date("2027-05-01T06:59:00Z"))).toEqual({ day: "2027-05-01", time: "08:59" });
});

it("groups only consecutive shared days with the same events, including the last day", () => {
  const ranges = findOverlaps([
    conf("B", { start: "2026-12-30", end: "2027-01-03" }),
    conf("C", { start: "2027-01-02" }),
    conf("A", { start: "2026-12-30", end: "2027-01-03", cfp: "2026-12-01" }),
    conf("next", { start: "2027-01-04" }),
    conf("undated", { cfp: "2027-01-02" }),
  ], "2026-12-31");
  expect(ranges.map(({ start, end, entries }) => [start, end, ids(entries)])).toEqual([
    ["2026-12-31", "2027-01-01", ["A", "B"]],
    ["2027-01-02", "2027-01-02", ["A", "B", "C"]],
    ["2027-01-03", "2027-01-03", ["A", "B"]],
  ]);
});

it("skips gaps between meetings and online-only days of split events", () => {
  const events = [
    conf("Meetup", { start: "2027-05-01", end: "2027-05-05", eventDays: [
      { date: "2027-05-01" }, { date: "2027-05-04" }, { date: "2027-05-05", onlineOnly: true },
    ] }),
    conf("Week", { start: "2027-05-01", end: "2027-05-05" }),
  ];
  const ranges = findOverlaps(events, "2027-05-01");
  expect(ranges.map(range => [range.start, range.end, range.entries[0].data.place])).toEqual([
    ["2027-05-01", "2027-05-01", "Somewhere"],
    ["2027-05-04", "2027-05-04", "Somewhere"],
  ]);
  expect(findOverlaps(events, "2027-05-06")).toEqual([]);
});

it("rejects split schedules with missing, duplicate or inconsistent dates", () => {
  const { data } = conf("Split", { schedule: "Two meetings", start: "2027-05-01", end: "2027-05-20" });
  const first = { date: data.start };
  const last = { date: data.end };
  expect(conferenceSchema.safeParse(data).success).toBe(false);
  expect(conferenceSchema.safeParse({ ...data, eventDays: [first, first, last] }).success).toBe(false);
  expect(conferenceSchema.safeParse({ ...data, eventDays: [first] }).success).toBe(false);
  expect(conferenceSchema.safeParse({ ...data, eventDays: [first, last] }).success).toBe(true);
});

it("keeps hybrid conferences and new meetups but skips online events and previously attended meetups", () => {
  const appearances = [{ date: "2026-01-01", title: "Talk", url: "https://example.org" }];
  const events = [
    conf("online", { place: "Online", online: true }),
    conf("hybrid", { online: true, appearances }),
    conf("spoke", { community: true, appearances }),
    conf("attended", { community: true }),
    conf("new", { community: true }),
    conf("return", {}),
  ];
  expect(ids(inPersonEvents(events, ["attended", "return"]))).toEqual(["hybrid", "new", "return"]);
  expect(ids(inPersonEvents(events))).toEqual(["hybrid", "attended", "new", "return"]);
});

it("filters by venue, including non-EU countries, and keeps unknown locations in All regions", () => {
  const events = [
    conf("UK", { place: "Liverpool, UK" }),
    conf("Norway", { place: "Oslo, Norway" }),
    conf("city pending", { place: "European city unannounced" }),
    conf("US", { place: "San Francisco, USA" }),
    conf("US state", { place: "San Jose, CA, USA" }),
    conf("Canada", { place: "Vancouver, BC, Canada" }),
    conf("Europe in title", { place: "Location TBA" }),
  ];
  expect(ids(inRegion(events, "europe"))).toEqual(["UK", "Norway", "city pending"]);
  expect(ids(inRegion(events, "usa"))).toEqual(["US", "US state"]);
  expect(inRegion(events, "all")).toEqual(events);
});
