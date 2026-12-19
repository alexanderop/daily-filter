<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { z } from "zod";
import { tryCatchJson, tryCatchSync } from "@utils/tryCatch";

const props = defineProps<{ date: string; ids: string[] }>();

const read = ref(new Set<string>());
const key = computed(() => `daily-filter:read:${props.date}`);

function mark() {
  for (const id of read.value) document.querySelector(`[data-item-row="${CSS.escape(id)}"]`)?.setAttribute("data-read", "");
}

function onClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-item-link]") : null;
  const id = link?.dataset.itemLink;
  if (!id || !props.ids.includes(id)) return;
  read.value = new Set([...read.value, id]);
  tryCatchSync(() => localStorage.setItem(key.value, JSON.stringify([...read.value])));
  mark();
}

onMounted(() => {
  const [, raw] = tryCatchSync(() => localStorage.getItem(key.value));
  const [, json] = tryCatchJson<unknown>(raw ?? "[]");
  const parsed = z.array(z.string()).safeParse(json);
  read.value = new Set(parsed.success ? parsed.data.filter(id => props.ids.includes(id)) : []);
  mark();
  document.addEventListener("click", onClick);
  document.addEventListener("auxclick", onClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onClick);
  document.removeEventListener("auxclick", onClick);
});

const total = computed(() => props.ids.length);
const done = computed(() => read.value.size);
</script>

<template>
  <div class="progress">
    <div class="meter" aria-hidden="true"><span :style="{ width: `${total ? (done / total) * 100 : 0}%` }" /></div>
    <p role="status">
      {{ done }} of {{ total }} opened<template v-if="total && done === total">. Done for today.</template>
    </p>
  </div>
</template>

<style scoped>
.progress {
  margin-top: 1.25rem;
}
p {
  margin: 0.375rem 0 0;
  font-size: 0.875rem;
  color: var(--color-muted-foreground);
}
</style>
