import { expect, it } from "vitest";
import { parseScoreAnswer } from "./score";

it("reads 0 to 10, Enter as skip and q as quit, and rejects anything else", () => {
  expect(parseScoreAnswer(" 0 ")).toEqual({ kind: "score", value: 0 });
  expect(parseScoreAnswer("10")).toEqual({ kind: "score", value: 10 });
  expect(parseScoreAnswer("")).toEqual({ kind: "skip" });
  expect(parseScoreAnswer("Q")).toEqual({ kind: "quit" });
  for (const bad of ["11", "7.5", "-1", "seven", "100"]) expect(parseScoreAnswer(bad)).toEqual({ kind: "invalid" });
});
