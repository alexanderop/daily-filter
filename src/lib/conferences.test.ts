import { expect, it } from "vitest";
import { dateRange, daysUntil, groupConferences } from "./conferences";
import type { Conference } from "./schema";

const conf = (id: string, data: Partial<Conference>) => ({
  id,
  data: { name: id, place: "Somewhere", online: false, focus: [], verified: false, ...data },
});

it("sorts conferences into open calls for papers, upcoming, undated and past", () => {
  const today = "2026-12-19";
  const groups = groupConferences(
    [
      conf("later", { start: "2027-05-21", end: "2027-05-25", cfp: "2027-03-01" }),
      conf("soon", { start: "2027-03-16", cfp: "2026-12-20" }),
      conf("cfp-closed", { start: "2027-04-12", cfp: "2026-11-30" }),
      conf("running", { start: "2026-12-18", end: "2026-12-20" }),
      conf("over", { start: "2026-10-01", end: "2026-10-02" }),
      conf("tba", {}),
    ],
    today
  );
  const ids = (list: { id: string }[]) => list.map(c => c.id);
  expect(ids(groups.cfpOpen)).toEqual(["soon", "later"]);
  expect(ids(groups.upcoming)).toEqual(["running", "soon", "cfp-closed", "later"]);
  expect(ids(groups.undated)).toEqual(["tba"]);
  expect(ids(groups.past)).toEqual(["over"]);
});

it("formats date ranges and counts days left", () => {
  expect(dateRange("2027-04-12")).toBe("12 Apr 2027");
  expect(dateRange("2027-05-21", "2027-05-25")).toBe("21–25 May 2027");
  expect(dateRange("2026-12-30", "2027-01-02")).toBe("30 Dec – 2 Jan 2027");
  expect(daysUntil("2026-12-20", "2026-12-19")).toBe(1);
});
