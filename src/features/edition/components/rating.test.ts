import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-vue";
import { FEEDBACK_FILE } from "@lib/feedback";
import { fromBase64 } from "@lib/github";
import { TOKEN_KEY } from "@lib/token";
import { createFeedbackStore, provideFeedbackStore } from "../client/store";
import RateScore from "./RateScore.vue";
import SaveBar from "./SaveBar.vue";

const DATE = "2026-12-19";
const KEY = `daily-filter:pending:${DATE}`;
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/**
Just enough of api.github.com: /user, then reading and writing feedback.jsonl.
`putStatuses` answers the next PUTs, e.g. [502] to fail the first save.
*/
function fakeGitHub(login: string, putStatuses: number[] = []) {
  let file: string | undefined;
  const commits: string[] = [];
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.endsWith("/user")) return login ? json(200, { login }) : json(401, { message: "Bad credentials" });
    if (!url.includes(`/contents/${FEEDBACK_FILE}`)) return json(404, { message: "Not Found" });
    if (init?.method !== "PUT")
      return file === undefined ? json(404, { message: "Not Found" }) : json(200, { sha: "s1", encoding: "base64", content: btoa(file) });
    const status = putStatuses.shift() ?? 201;
    if (status >= 400) return json(status, { message: "Server Error" });
    file = fromBase64(JSON.parse(String(init.body)).content);
    commits.push(file);
    return json(status, { commit: { html_url: `https://github.test/commit/${commits.length}` } });
  };
  return { fetch, commits };
}

async function mountPage(github: ReturnType<typeof fakeGitHub>) {
  provideFeedbackStore(createFeedbackStore({ fetch: github.fetch, storage: localStorage, now: () => new Date("2026-12-19T07:00:00Z") }));
  const item = await render(RateScore, { props: { date: DATE, item: "a", title: "Item A" } });
  const bar = await render(SaveBar, { props: { date: DATE } });
  return { item, bar };
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(TOKEN_KEY, "github_pat_test");
});
afterEach(() => provideFeedbackStore(undefined));

describe("given the owner's token is saved", () => {
  it("keeps a score through a failed save and commits it on retry", async () => {
    const github = fakeGitHub("alexanderop", [502]);
    const { item, bar } = await mountPage(github);
    const save = bar.getByRole("button", { name: "Save to GitHub" });

    await item.getByRole("button", { name: "Rate Item A" }).click();
    await item.getByRole("radio", { name: "7" }).click();
    const rated = item.getByRole("button", { name: "Rated 7 of 10: Item A" });
    await expect.element(rated).toHaveFocus();
    await expect.element(bar.getByRole("status")).toHaveTextContent("1 rating not committed yet");
    await save.click();

    await expect.element(bar.getByRole("status")).toHaveTextContent(
      "GitHub refused the commit: Server Error. Your 1 rating is kept on this device."
    );
    await expect.element(rated).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY) ?? "{}")).toEqual({ a: 7 });

    await save.click();
    await expect.element(bar.getByRole("status")).toHaveTextContent("Committed 1 rating. View commit");
    await expect.element(save).toBeDisabled();
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(github.commits).toEqual(['{"date":"2026-12-19","item":"a","rating":7,"at":"2026-12-19T07:00:00.000Z"}\n']);
  });

  it("restores unsaved scores after a reload, including a 0", async () => {
    localStorage.setItem(KEY, JSON.stringify({ a: 0 }));
    const { item, bar } = await mountPage(fakeGitHub("alexanderop"));
    await expect.element(item.getByRole("button", { name: "Rated 0 of 10: Item A" })).toBeInTheDocument();
    await expect.element(bar.getByRole("status")).toHaveTextContent("1 rating not committed yet");
  });

  it("records a 0 like any other score, and choosing it again undoes it", async () => {
    const { item, bar } = await mountPage(fakeGitHub("alexanderop"));
    await item.getByRole("button", { name: "Rate Item A" }).click();
    await item.getByRole("radio", { name: "0" }).click();
    await expect.element(bar.getByRole("status")).toHaveTextContent("1 rating not committed yet");
    await item.getByRole("button", { name: "Rated 0 of 10: Item A" }).click();
    await item.getByRole("radio", { name: "0" }).click();
    await expect.element(item.getByRole("button", { name: "Rate Item A" })).toBeInTheDocument();
  });

  it("shows a saved 0 from the build as rated", async () => {
    provideFeedbackStore(createFeedbackStore({ fetch: fakeGitHub("alexanderop").fetch, storage: localStorage }));
    const item = await render(RateScore, { props: { date: DATE, item: "a", title: "Item A", saved: 0 } });
    await expect.element(item.getByRole("button", { name: "Rated 0 of 10: Item A" })).toBeInTheDocument();
  });

  it("closes the score panel with Escape and keeps the old score", async () => {
    const { item } = await mountPage(fakeGitHub("alexanderop"));
    const toggle = item.getByRole("button", { name: "Rate Item A" });
    await toggle.click();
    await expect.element(item.getByRole("radio", { name: "3" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect.element(item.getByRole("radio", { name: "3" })).not.toBeInTheDocument();
    await expect.element(toggle).toHaveFocus();
  });
});

describe("readers and other accounts see no rating controls", () => {
  it("without a token", async () => {
    localStorage.clear();
    const { item, bar } = await mountPage(fakeGitHub("alexanderop"));
    await expect.element(bar.getByRole("button", { name: "Save to GitHub" })).not.toBeInTheDocument();
    await expect.element(item.getByRole("button", { name: "Rate Item A" })).not.toBeInTheDocument();
  });

  it("with a token for someone else", async () => {
    const { item } = await mountPage(fakeGitHub("someone-else"));
    await expect.element(item.getByRole("button", { name: "Rate Item A" })).not.toBeInTheDocument();
  });
});
