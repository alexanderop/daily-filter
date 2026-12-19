<script setup lang="ts">
import { onMounted, ref } from "vue";
import { catchUp, visit, type PickSummary } from "@lib/briefing";
import { readIds, useReader } from "@lib/useReader";
import { usePicks } from "../usePicks";
import PickList from "./PickList.vue";

const props = defineProps<{ latest: string }>();
const { reader, update } = useReader();
const { picks, reload, failed } = usePicks();
const selection = ref<PickSummary[]>([]);

async function prepare() {
  const range = reader.value.missed;
  if (!range) return;
  await reload();
  if (!picks.value) return;
  const dates = new Set(picks.value.filter(p => p.date > range.after && p.date < range.before).map(p => p.date));
  const opened = new Set([...dates].flatMap(date => [
    ...readIds(`daily-filter:read:${date}`), ...readIds(`daily-filter:summaries:${date}`),
  ]));
  selection.value = catchUp(picks.value, reader.value, opened);
  if (!selection.value.length) dismiss();
  else if (!range.ids) {
    const ids = selection.value.map(item => item.id);
    update(state => ({ ...state, missed: { ...range, ids } }));
  }
}
function dismiss() {
  update(state => ({ ...state, missed: undefined }));
}
onMounted(() => {
  update(state => visit(state, props.latest));
  void prepare();
});
</script>

<template>
  <details v-if="reader.missed && (selection.length || failed)" class="catchup">
    <summary>While you were away <span v-if="selection.length">· {{ selection.length }} {{ selection.length === 1 ? "pick" : "picks" }}</span></summary>
    <p v-if="failed">Couldn’t load previous editions. <button @click="prepare">Retry</button></p>
    <template v-else>
      <p class="muted">Highlights from missed editions, starting with each day’s top pick.</p>
      <PickList :items="selection" />
    </template>
    <button @click="dismiss">Done catching up</button>
  </details>
</template>

<style scoped>
.catchup { margin: .85rem 0; border: 1px solid var(--color-border); background: var(--color-surface); border-radius: .65rem; padding: 0 1rem; }
summary { cursor: pointer; font-weight: 600; padding-block: .75rem; }
summary::marker, button { color: var(--color-primary); }
span, p { color: var(--color-muted-foreground); font-size: .9rem; }
p { margin-top: 0; }
button { cursor: pointer; background: none; border: 0; padding: .8rem 0; font: 600 .95rem var(--font-reading); }
</style>
