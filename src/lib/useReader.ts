import { onBeforeUnmount, onMounted, ref } from "vue";
import { tryCatchJson, tryCatchSync } from "@utils/tryCatch";
import { readerSchema, type Decision, type Reader } from "./briefing";

const storageKey = "daily-filter:reader";
const reader = ref<Reader>(readerSchema.parse({}));
const warning = ref(false);
let users = 0;

export function readIds(key: string) {
  const [, raw] = tryCatchSync(() => localStorage.getItem(key));
  const [, ids] = tryCatchJson<unknown>(raw ?? "[]");
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
}

function refresh() {
  const [error, raw] = tryCatchSync(() => localStorage.getItem(storageKey));
  if (error || warning.value) return;
  const [, value] = tryCatchJson<unknown>(raw ?? "{}");
  const parsed = readerSchema.safeParse(value);
  if (parsed.success) reader.value = parsed.data;
  else warning.value = true;
}

function update(change: (state: Reader) => Reader) {
  const updated = change(reader.value);
  if (updated === reader.value) return;
  reader.value = updated;
  if (warning.value) return;
  const [error] = tryCatchSync(() => localStorage.setItem(storageKey, JSON.stringify(updated)));
  warning.value = Boolean(error);
}

function decide(id: string, choice: Decision) {
  update(state => {
    const decisions = { ...state.decisions };
    if (decisions[id] === choice) delete decisions[id];
    else decisions[id] = choice;
    return { ...state, decisions };
  });
}

// Share one store across the hydrated islands, leaving static rendering free of personal data.
export function useReader() {
  const ready = ref(false);
  onMounted(() => {
    if (users++ === 0) {
      refresh();
      window.addEventListener("storage", refresh);
      window.addEventListener("pageshow", refresh);
    }
    ready.value = true;
  });
  onBeforeUnmount(() => {
    if (--users === 0) {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    }
  });
  return { ready, reader, warning, update, decide };
}
