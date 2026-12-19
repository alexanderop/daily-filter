import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { FAKE_TOKEN, startFakeGitHub, type FakeGitHub } from "../../tests/support/fakeGitHub";
import { parseFeedback } from "./rules";
import { FEEDBACK_FILE, commitFeedback } from "./feedback";
import type { GitHubTarget } from "./github";

let github: FakeGitHub;
let target: GitHubTarget;
const NOW = new Date("2026-12-19T07:30:00Z");
const request = { date: "2026-12-19", ratings: [{ item: "a", rating: 8 }] };
const fileText = () => github.files.get(FEEDBACK_FILE)?.toString("utf8") ?? "";
const items = () => parseFeedback(fileText()).lines.map(line => `${line.item}:${line.rating}`);

beforeAll(async () => {
  github = await startFakeGitHub({ login: "owner" });
  target = { apiUrl: github.url, repo: "owner/daily-filter", branch: "main", token: FAKE_TOKEN };
});
afterAll(() => github.close());
beforeEach(() => {
  github.files.clear();
  github.commits.length = 0;
  github.beforePut = undefined;
  github.failNextPut = undefined;
});

it("creates feedback.jsonl on the first save and appends on the next", async () => {
  expect(await commitFeedback(target, request, NOW)).toMatchObject({ ok: true, data: { count: 1 } });
  await commitFeedback(target, { ...request, ratings: [{ item: "b", rating: 0 }] }, NOW);
  expect(items()).toEqual(["a:8", "b:0"]);
  expect(github.commits.map(commit => commit.message)).toEqual([
    "feedback: rate 2026-12-19 (1)",
    "feedback: rate 2026-12-19 (1)",
  ]);
});

it("keeps a line committed by someone else between reading and writing", async () => {
  github.files.set(FEEDBACK_FILE, Buffer.from('{"date":"2026-12-18","item":"old","rating":9,"at":"x"}\n'));
  let raced = false;
  github.beforePut = path => {
    if (raced) return;
    raced = true;
    github.files.set(path, Buffer.from(`${fileText()}{"date":"2026-12-18","item":"agent","rating":2,"at":"y"}\n`));
  };

  expect(await commitFeedback(target, request, NOW)).toMatchObject({ ok: true });
  expect(items()).toEqual(["old:9", "agent:2", "a:8"]);
});

it("reports a refused write and commits nothing", async () => {
  github.failNextPut = 403;
  expect(await commitFeedback(target, request, NOW)).toMatchObject({ ok: false, status: 403 });
  expect(github.commits).toEqual([]);
});
