<script setup lang="ts">
import { computed } from "vue";
import { useReader } from "@lib/useReader";
import { callKey } from "@lib/briefing";
import type { EventEntry } from "@lib/conferences";

const props = defineProps<{ event: EventEntry }>();
const emit = defineEmits<{ chosen: [] }>();
const { reader, ready, update } = useReader();
const key = computed(() => callKey(props.event));
const choice = computed(() => reader.value.calls[key.value]);
function choose(value: "applied" | "pass") {
  update(state => {
    const calls = { ...state.calls };
    if (choice.value === value) delete calls[key.value];
    else calls[key.value] = value;
    return { ...state, calls };
  });
  emit("chosen");
}
</script>

<template>
  <div v-if="ready" class="decisions" role="group" :aria-label="'CFP decision for ' + event.data.name">
    <button :aria-pressed="choice === 'applied'" @click="choose('applied')">Applied</button>
    <button :aria-pressed="choice === 'pass'" @click="choose('pass')">Pass</button>
  </div>
</template>

<style scoped>
.decisions { display: flex; align-items: center; gap: .45rem; }
button { cursor: pointer; font: 600 .84rem var(--font-reading); padding: .45rem .7rem; color: var(--color-foreground); border: 1px solid var(--color-border); background: transparent; border-radius: .45rem; }
button:hover, button[aria-pressed=true] { border-color: var(--color-primary); color: var(--color-primary); }
button[aria-pressed=true]::before { content: '✓ '; }
</style>
