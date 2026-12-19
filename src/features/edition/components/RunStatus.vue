<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { berlinNow, dateRange } from "@lib/conferences";
import { isLate } from "@lib/briefing";

const props = defineProps<{
  date: string; completedAt?: string; missing?: string[]; built: ReturnType<typeof berlinNow>;
}>();
const clock = ref(props.built);
const late = computed(() => isLate(props.date, clock.value));
const completed = computed(() => props.completedAt ? berlinNow(new Date(props.completedAt)) : undefined);
function refresh() { clock.value = berlinNow(); }
let timer: number;
onMounted(() => {
  refresh();
  timer = window.setInterval(refresh, 60_000);
  window.addEventListener("pageshow", refresh);
});
onBeforeUnmount(() => {
  window.clearInterval(timer);
  window.removeEventListener("pageshow", refresh);
});
</script>

<template>
  <span class="run" role="status">
    <strong v-if="late">Today’s edition is late · </strong>
    Latest edition {{ dateRange(completed?.day ?? date) }}<template v-if="completed"> · {{ completed.time }} Berlin</template>
    <strong v-if="missing?.length"> · {{ missing.join(", ") }} unavailable</strong>
  </span>
</template>

<style scoped>
.run { font-size: .84rem; color: var(--color-muted-foreground); }
strong { font-weight: 600; color: #ffd18c; }
</style>
