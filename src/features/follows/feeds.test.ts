import { expect, it } from "vitest";
import { activeness } from "./feeds";

const on = (date: string) => activeness([{ date: "2026-12-01" }, { date }], "2026-12-19");

it("labels how recently someone was active, relative to the edition date", () => {
  expect(on("2026-12-19")).toEqual({ days: 0, label: "Active today", recent: true });
  expect(on("2026-12-18").label).toBe("Active yesterday");
  expect(on("2026-12-12")).toEqual({ days: 7, label: "Active 7 days ago", recent: true });
  expect(on("2026-12-10").recent).toBe(false);
  expect(activeness([{ date: "2026-11-20" }], "2026-12-19")).toEqual({ days: 29, label: "Quiet for 4 weeks", recent: false });
  expect(activeness([], "2026-12-19")).toEqual({ days: null, label: "No activity yet", recent: false });
});
