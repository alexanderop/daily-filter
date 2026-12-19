import { tryCatchSync } from "@utils/tryCatch";
import { GITHUB } from "./config";
import { getLogin, type GitHubTarget } from "./github";

/**
The admin's GitHub token lives in this browser only. Readers never have one,
so they never see rating controls.
*/
export const TOKEN_KEY = "daily-filter:github-token";

export type TokenStorage = Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;

export const readToken = (storage: TokenStorage): string | null =>
  tryCatchSync(() => storage?.getItem(TOKEN_KEY) ?? null)[1] ?? null;

export const writeToken = (storage: TokenStorage, token: string) =>
  tryCatchSync(() => storage?.setItem(TOKEN_KEY, token.trim()));

export const clearToken = (storage: TokenStorage) => tryCatchSync(() => storage?.removeItem(TOKEN_KEY));

export const targetFor = (token: string, fetchImpl?: typeof fetch): GitHubTarget => ({
  apiUrl: GITHUB.apiUrl,
  repo: GITHUB.repo,
  branch: GITHUB.branch,
  token,
  fetch: fetchImpl,
});

export type Verified = { ok: true; login: string } | { ok: false; message: string };

/** Accepts the token only if GitHub knows it and it belongs to the owner. */
export async function verifyToken(token: string, fetchImpl?: typeof fetch): Promise<Verified> {
  const login = await getLogin(targetFor(token, fetchImpl));
  if (!login.ok) return { ok: false, message: login.status === 401 ? "GitHub rejected this token." : login.message };
  if (login.data.toLowerCase() !== GITHUB.owner.toLowerCase())
    return { ok: false, message: `This token belongs to ${login.data}, not ${GITHUB.owner}.` };
  return { ok: true, login: login.data };
}
