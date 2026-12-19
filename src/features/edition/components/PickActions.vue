<script setup lang="ts">
import { computed } from "vue";
import { useReader } from "@lib/useReader";

const props = defineProps<{ id: string; title: string; saveOnly?: boolean }>();
const { ready, reader, decide } = useReader();
const selected = computed(() => reader.value.decisions[props.id]);
const choices = [
  { id: "saved", label: "Save for later", active: "Saved" },
  { id: "known", label: "Already know this", active: "Already know this" },
  { id: "skip", label: "Not interested", active: "Not interested" },
] as const;
</script>

<template>
  <div v-if="ready" class="choices" role="group" :aria-label="'Actions for ' + title">
    <button v-for="choice in saveOnly ? choices.slice(0, 1) : choices" :key="choice.id" :aria-pressed="selected === choice.id" @click="decide(id, choice.id)">
      <svg v-if="choice.id === 'saved'" aria-hidden="true" viewBox="0 0 20 20"><path d="M5 3h10v14l-5-3-5 3Z" /></svg>
      <span v-else-if="selected === choice.id" aria-hidden="true">✓</span>
      {{ selected === choice.id ? choice.active : choice.label }}
    </button>
  </div>
</template>

<style scoped>
.choices { display: flex; align-items: center; flex-wrap: wrap; gap: .1rem .5rem; }
button { display: inline-flex; align-items: center; gap: .25rem; padding: .42rem .45rem; color: var(--color-muted-foreground); font: 600 .84rem var(--font-reading); background: transparent; cursor: pointer; border: 1px solid transparent; border-radius: .45rem; }
button:first-child { padding-left: 0; color: var(--color-primary); }
button:hover { color: var(--color-foreground); }
button[aria-pressed=true] { padding-left: .45rem; color: var(--color-primary); background: var(--color-surface); border-color: var(--color-border); }
svg { width: 1rem; height: 1rem; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linejoin: round; }
[aria-pressed=true] svg { fill: currentColor; }
@media (max-width: 36rem) {
  .choices { gap: .1rem .45rem; }
  button { font-size: .79rem; min-height: 2.45rem; padding-inline: .05rem; }
}
</style>
