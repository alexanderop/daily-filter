<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId } from "vue";
import { MAX_SCORE, type Rating } from "@lib/schema";
import { useFeedback } from "../client/store";

const props = defineProps<{ date: string; item: string; title: string; saved?: Rating }>();
const store = useFeedback();
const open = ref(false);
const toggle = ref<HTMLButtonElement>();
const panelId = useId();
const scores = Array.from({ length: MAX_SCORE + 1 }, (_, score) => score);

onMounted(() => store.register(props.date, props.item, props.saved));

const current = computed(() => store.current(props.item));
const unsaved = computed(() => props.item in store.state.pending);
const tone = computed(() => {
  if (current.value === undefined) return "none";
  if (current.value >= 7) return "high";
  return current.value <= 3 ? "low" : "mid";
});
const label = computed(() =>
  current.value === undefined ? `Rate ${props.title}` : `Rated ${current.value} of 10: ${props.title}`
);

async function close() {
  open.value = false;
  await nextTick();
  toggle.value?.focus();
}

function choose(score: number) {
  store.rate(props.item, score);
  void close();
}
</script>

<template>
  <div v-if="store.state.session.state === 'admin'" class="rate" @keydown.escape="close">
    <button
      ref="toggle"
      type="button"
      class="toggle"
      :data-tone="tone"
      :data-unsaved="unsaved || undefined"
      :aria-expanded="open"
      :aria-controls="panelId"
      :aria-label="label"
      @click="open = !open"
    >
      <span v-if="current === undefined">Rate</span>
      <span v-else><strong>{{ current }}</strong>/10</span>
    </button>
    <fieldset v-if="open" :id="panelId" class="panel">
      <legend>Score “{{ title }}”</legend>
      <div class="scores">
        <label v-for="score in scores" :key="score" class="score">
          <input
            type="radio"
            :name="`score-${item}`"
            :value="score"
            :checked="current === score"
            @click="choose(score)"
            @keydown.enter.prevent="choose(score)"
          />
          <span>{{ score }}</span>
        </label>
      </div>
      <p class="hint"><span>0 skip it</span><span>10 must read</span></p>
    </fieldset>
  </div>
</template>

<style scoped>
.rate {
  position: relative;
}
.toggle {
  min-width: 64px;
  height: 44px;
  padding: 0 0.75rem;
  border-radius: var(--radius-card);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-foreground);
  font: inherit;
  cursor: pointer;
}
.toggle[data-tone="high"] {
  background: var(--color-success);
  border-color: var(--color-success);
  color: var(--color-primary-foreground);
}
.toggle[data-tone="mid"] {
  background: var(--color-surface-muted);
}
.toggle[data-tone="low"] {
  background: var(--color-danger);
  border-color: var(--color-danger);
  color: var(--color-primary-foreground);
}
.toggle[data-unsaved] {
  outline: 2px dashed var(--color-primary);
  outline-offset: 2px;
}
.panel {
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  z-index: 4;
  width: min(19rem, calc(100vw - 2rem));
  margin: 0;
  padding: 0.75rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.4);
}
legend {
  float: left;
  width: 100%;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  color: var(--color-muted-foreground);
}
.scores {
  clear: both;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.375rem;
}
.score {
  position: relative;
}
.score input {
  position: absolute;
  inset: 0;
  opacity: 0;
  margin: 0;
}
.score span {
  display: grid;
  place-items: center;
  height: 44px;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  background: var(--color-surface-muted);
  font-weight: 600;
  cursor: pointer;
}
.score input:checked + span {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-foreground);
}
.score input:focus-visible + span {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
@media (max-width: 600px) {
  /* Below the item instead of floating, so it never leaves a narrow screen. */
  .rate {
    width: 100%;
  }
  .panel {
    position: static;
    margin-top: 0.5rem;
    width: min(19rem, 100%);
  }
}
.hint {
  display: flex;
  justify-content: space-between;
  margin: 0.5rem 0 0;
  font-size: 0.75rem;
  color: var(--color-muted-foreground);
}
</style>
