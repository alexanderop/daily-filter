<script setup lang="ts">
import { computed } from "vue";
import { useReader } from "@lib/useReader";

const props = defineProps<{ date: string; today?: boolean; bottom?: boolean }>();
const { reader, ready, update } = useReader();
const finished = computed(() => reader.value.finished.includes(props.date));

function toggleFinished() {
  update(state => ({
    ...state,
    finished: finished.value ? state.finished.filter(date => date !== props.date) : [...state.finished, props.date],
  }));
}

</script>

<template>
  <div v-if="ready" :class="{ bottom }">
    <span v-if="bottom && finished">✓ Finished</span>
    <button v-else :aria-pressed="finished" @click="toggleFinished">
      <template v-if="finished">Reopen edition</template>
      <template v-else-if="bottom">Finish briefing</template>
      <template v-else>{{ today ? "Done for today" : "Finish edition" }}</template>
    </button>
  </div>
</template>

<style scoped>
div { margin-left: auto; }
.bottom { margin: .45rem auto; }
span { color: var(--color-success); }
button { font: 600 .86rem var(--font-reading); cursor: pointer; border: 1px solid var(--color-border); background: var(--color-surface); border-radius: .5rem; color: var(--color-foreground); padding: .45rem .75rem; }
button:hover { border-color: var(--color-primary); }
@media (max-width: 39rem) {
  button { font-size: .8rem; padding: .48rem .5rem; }
}
</style>
