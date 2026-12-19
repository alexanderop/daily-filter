import { computed, reactive } from "vue";
import { z } from "zod";
import { commitFeedback } from "@lib/feedback";
import { rating, type Rating } from "@lib/schema";
import { readToken, targetFor, verifyToken, type TokenStorage } from "@lib/token";
import { tryCatchJson, tryCatchSync } from "@utils/tryCatch";

type Session = { state: "checking" } | { state: "guest" } | { state: "admin"; login: string; token: string };
type Status = "idle" | "saving" | "saved" | "error";

export interface FeedbackDeps {
  fetch: typeof fetch;
  /** null when the browser refuses storage; scores then live only in memory. */
  storage: TokenStorage;
  now?: () => Date;
}

interface FeedbackState {
  session: Session;
  date: string;
  pending: Record<string, Rating>;
  saved: Record<string, Rating>;
  status: Status;
  message: string;
  commitUrl: string;
}

const pendingSchema = z.record(z.string(), rating);
const storageKey = (date: string) => `daily-filter:pending:${date}`;

/**
State shared by every rating island on a page: whether the owner's token is
present, the scores not yet committed, and the last save result. Unsaved
scores are kept in storage so a failed save or a reload never loses them.
*/
export function createFeedbackStore(deps: FeedbackDeps) {
  const state = reactive<FeedbackState>({
    session: { state: "checking" },
    date: "",
    pending: {},
    saved: {},
    status: "idle",
    message: "",
    commitUrl: "",
  });
  let sessionRequest: Promise<void> | undefined;

  const persist = () => {
    const key = storageKey(state.date);
    const empty = Object.keys(state.pending).length === 0;
    tryCatchSync(() =>
      empty ? deps.storage?.removeItem(key) : deps.storage?.setItem(key, JSON.stringify(state.pending))
    );
  };

  function restore(date: string) {
    if (state.date === date) return;
    state.date = date;
    const [, raw] = tryCatchSync(() => deps.storage?.getItem(storageKey(date)) ?? null);
    const [, json] = tryCatchJson<unknown>(raw ?? "{}");
    const parsed = pendingSchema.safeParse(json);
    state.pending = parsed.success ? parsed.data : {};
  }

  async function checkSession() {
    const token = readToken(deps.storage);
    if (!token) {
      state.session = { state: "guest" };
      return;
    }
    const verified = await verifyToken(token, deps.fetch);
    state.session = verified.ok ? { state: "admin", login: verified.login, token } : { state: "guest" };
  }

  function register(date: string, item: string, saved: Rating | undefined) {
    restore(date);
    if (saved !== undefined && !(item in state.saved)) state.saved[item] = saved;
    sessionRequest ??= checkSession();
    return sessionRequest;
  }

  const current = (item: string): Rating | undefined => state.pending[item] ?? state.saved[item];

  function rate(item: string, value: Rating) {
    // Choosing the current score again undoes the unsaved choice.
    const next = current(item) === value ? undefined : value;
    delete state.pending[item];
    if (next !== undefined && state.saved[item] !== next) state.pending[item] = next;
    if (state.status === "saved" || state.status === "error") state.status = "idle";
    persist();
  }

  const pendingCount = computed(() => Object.keys(state.pending).length);

  async function save() {
    if (pendingCount.value === 0 || state.status === "saving" || state.session.state !== "admin") return;
    state.status = "saving";
    const sent = { ...state.pending };
    const result = await commitFeedback(
      targetFor(state.session.token, deps.fetch),
      { date: state.date, ratings: Object.entries(sent).map(([item, value]) => ({ item, rating: value })) },
      deps.now?.() ?? new Date()
    );
    if (!result.ok) {
      state.status = "error";
      state.message = `GitHub refused the commit: ${result.message}`;
      return;
    }
    for (const [item, value] of Object.entries(sent)) {
      state.saved[item] = value;
      if (state.pending[item] === value) delete state.pending[item];
    }
    persist();
    state.status = "saved";
    state.message = `Committed ${result.data.count} rating${result.data.count === 1 ? "" : "s"}.`;
    state.commitUrl = result.data.commitUrl;
  }

  return { state, register, current, rate, save, pendingCount };
}

export type FeedbackStore = ReturnType<typeof createFeedbackStore>;

let shared: FeedbackStore | undefined;

const browserStorage = (): TokenStorage => tryCatchSync(() => globalThis.localStorage)[1] ?? null;

/**
The page-wide store. Astro islands of one framework share module instances,
so every RateScore and the SaveBar see the same state.
*/
export function useFeedback(): FeedbackStore {
  shared ??= createFeedbackStore({ fetch: (...args) => globalThis.fetch(...args), storage: browserStorage() });
  return shared;
}

/** Tests swap in a store with fake fetch and storage. */
export function provideFeedbackStore(store: FeedbackStore | undefined) {
  shared = store;
}
