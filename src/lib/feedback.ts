import { appendFeedback } from "./rules";
import { getFile, putFile, type GitHubResult, type GitHubTarget } from "./github";
import type { Rating } from "./schema";

export const FEEDBACK_FILE = "content/feedback.jsonl";

export interface FeedbackRequest {
  date: string;
  ratings: { item: string; rating: Rating }[];
}

const MAX_ATTEMPTS = 2;

/**
Appends scores to content/feedback.jsonl in one commit. If another commit
changed the file in between (the morning agent, another tab), it re-reads the
file and appends again, so nobody's lines are lost.
*/
export async function commitFeedback(
  target: GitHubTarget,
  request: FeedbackRequest,
  now: Date
): Promise<GitHubResult<{ count: number; commitUrl: string }>> {
  const message = `feedback: rate ${request.date} (${request.ratings.length})`;
  let last: GitHubResult<{ count: number; commitUrl: string }> = { ok: false, status: 500, message: "Not attempted" };
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const current = await getFile(target, FEEDBACK_FILE);
    if (!current.ok && current.status !== 404) return current;
    const existing = current.ok ? current.data : { sha: undefined, content: "" };
    const content = appendFeedback(existing.content, request.ratings, request.date, now.toISOString());
    const put = await putFile(target, { path: FEEDBACK_FILE, message, content, sha: existing.sha });
    if (put.ok) return { ok: true, data: { count: request.ratings.length, commitUrl: put.data.commitUrl } };
    last = put;
    if (put.status !== 409) return put;
  }
  return last;
}
