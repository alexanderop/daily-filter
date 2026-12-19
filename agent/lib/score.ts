import { MAX_SCORE, type Rating } from "@lib/schema";

export type ScoreAnswer = { kind: "score"; value: Rating } | { kind: "skip" } | { kind: "quit" } | { kind: "invalid" };

/**
One answer typed at the `pnpm rate` prompt: a whole number 0–10, Enter to
skip, or q to stop.
*/
export function parseScoreAnswer(input: string): ScoreAnswer {
  const answer = input.trim().toLowerCase();
  if (answer === "") return { kind: "skip" };
  if (answer === "q") return { kind: "quit" };
  if (!/^\d{1,2}$/.test(answer)) return { kind: "invalid" };
  const value = Number(answer);
  return value <= MAX_SCORE ? { kind: "score", value } : { kind: "invalid" };
}
