import { z } from "zod";
import { tryCatch } from "@utils/tryCatch";

/**
The slice of the GitHub REST API the admin needs, written for the browser
(GitHub Pages has no server). The token is a fine-grained personal access
token with Contents read and write on this one repository.
*/
export interface GitHubTarget {
  apiUrl: string;
  repo: string;
  branch: string;
  token: string;
  fetch?: typeof fetch;
}

export type GitHubResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

const fail = (status: number, message: string) => ({ ok: false, status, message }) as const;
const messageBody = z.object({ message: z.string() });

async function call<T>(target: GitHubTarget, url: string, init: RequestInit, schema: z.ZodType<T>): Promise<GitHubResult<T>> {
  const send = target.fetch ?? globalThis.fetch.bind(globalThis);
  const [networkError, response] = await tryCatch(
    send(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${target.token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
      },
    })
  );
  if (networkError) return fail(502, `GitHub unreachable: ${networkError.message}`);
  const [, body] = await tryCatch<unknown>(response.json());
  if (!response.ok) {
    const detail = messageBody.safeParse(body);
    return fail(response.status, detail.success ? detail.data.message : response.statusText);
  }
  const parsed = schema.safeParse(body);
  return parsed.success ? { ok: true, data: parsed.data } : fail(502, "Unexpected response from GitHub");
}

/** UTF-8 safe base64, in browsers and Node alike. */
export function toBase64(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCodePoint(byte);
  return btoa(binary);
}

export function fromBase64(base64: string): string {
  const binary = atob(base64.replaceAll(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(binary, char => char.codePointAt(0) ?? 0));
}

export async function getLogin(target: GitHubTarget): Promise<GitHubResult<string>> {
  const result = await call(target, `${target.apiUrl}/user`, {}, z.object({ login: z.string() }));
  return result.ok ? { ok: true, data: result.data.login } : result;
}

const contentsUrl = (target: GitHubTarget, path: string) => `${target.apiUrl}/repos/${target.repo}/contents/${path}`;

export async function getFile(target: GitHubTarget, path: string): Promise<GitHubResult<{ sha: string; content: string }>> {
  const result = await call(
    target,
    `${contentsUrl(target, path)}?ref=${encodeURIComponent(target.branch)}`,
    { cache: "no-store" },
    z.object({ sha: z.string(), encoding: z.string(), content: z.string() })
  );
  if (!result.ok) return result;
  if (result.data.encoding !== "base64") return fail(413, "File is too large to edit here");
  return { ok: true, data: { sha: result.data.sha, content: fromBase64(result.data.content) } };
}

export interface PutFile {
  path: string;
  content: string;
  message: string;
  /** Blob sha being replaced. Omit to create the file. */
  sha?: string;
}

/**
Commits one file. A stale or missing sha comes back as 409 (GitHub answers 409
for a mismatch and 422 for a missing sha on an existing file).
*/
export async function putFile(target: GitHubTarget, file: PutFile): Promise<GitHubResult<{ commitUrl: string }>> {
  const result = await call(
    target,
    contentsUrl(target, file.path),
    {
      method: "PUT",
      body: JSON.stringify({
        message: file.message,
        content: toBase64(file.content),
        branch: target.branch,
        ...(file.sha && { sha: file.sha }),
      }),
    },
    z.object({ commit: z.object({ html_url: z.string() }) })
  );
  if (result.ok) return { ok: true, data: { commitUrl: result.data.commit.html_url } };
  return result.status === 422 ? fail(409, result.message) : result;
}
