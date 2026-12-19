<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import FinishButton from "./FinishButton.vue";
import { readIds, useReader } from "@lib/useReader";
import { tryCatchSync } from "@utils/tryCatch";

const props = defineProps<{ date: string; ids: string[]; today?: boolean }>();
const { ready, reader, warning } = useReader();
const read = ref(new Set<string>());
const key = `daily-filter:read:${props.date}`;
const reviewed = ref(new Set<string>());
const reviewedKey = `daily-filter:summaries:${props.date}`;
const finished = computed(() => reader.value.finished.includes(props.date));
const handled = computed(() => props.ids.filter(id =>
  read.value.has(id) || reviewed.value.has(id) || reader.value.decisions[id]
).length);
const total = computed(() => props.ids.length);
const percent = computed(() => finished.value ? 100 : 100 * handled.value / Math.max(total.value, 1));

function mark() {
  for (const id of read.value) document.querySelector(`[data-item-row="${CSS.escape(id)}"]`)?.setAttribute("data-read", "");
}
function remember(set: Set<string>, storage: string, id?: string) {
  if (!id || !props.ids.includes(id)) return;
  set.add(id);
  const [error] = tryCatchSync(() => localStorage.setItem(storage, JSON.stringify([...set])));
  if (error) warning.value = true;
}

function onClick(event: MouseEvent) {
  if (event.button > 1 || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLElement>("[data-item-link]");
  if (!link) return;
  remember(read.value, key, link.dataset.itemLink);
  mark();
}

function onSummary(event: Event) {
  if (event.target instanceof HTMLDetailsElement && event.target.open) {
    remember(reviewed.value, reviewedKey, event.target.dataset.summary);
  }
}

onMounted(() => {
  read.value = new Set(readIds(key).filter(id => props.ids.includes(id)));
  reviewed.value = new Set(readIds(reviewedKey));
  mark();
  document.addEventListener("click", onClick);
  document.addEventListener("auxclick", onClick);
  document.addEventListener("toggle", onSummary, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onClick);
  document.removeEventListener("auxclick", onClick);
  document.removeEventListener("toggle", onSummary, true);
});
</script>

<template>
  <div v-if="ready" class="progress">
    <div class="meter" aria-hidden="true"><span :style="{ width: percent + '%' }" /></div>
    <span v-if="finished" class="finished">✓ Finished</span>
    <span v-else>{{ handled }} reviewed</span>
    <span role="status">{{ read.size }} of {{ total }} opened</span>
    <FinishButton :date="date" :today="today" />
  </div>
  <p v-if="warning" role="alert">Browser storage unavailable. Changes may be lost on reload.</p>
</template>

<style scoped>
.progress { display: flex; flex-wrap: wrap; align-items: center; gap: .4rem .8rem; color: var(--color-muted-foreground); font-size: .86rem; margin-top: .55rem; }
.meter { flex: 1; height: .33rem; }
.finished { color: var(--color-success); }
@media (max-width: 39rem) {
  .progress { gap: .4rem .6rem; font-size: .79rem; }
  .meter { flex-basis: 100%; }
}
</style>
