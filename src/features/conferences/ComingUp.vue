<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { berlinNow, dateRange, daysUntil, deadlineLabel, deadlineText, type EventEntry } from "@lib/conferences";
import { callKey, upcomingCalls } from "@lib/briefing";
import { readIds, useReader } from "@lib/useReader";
import { withBase } from "@lib/paths";
import CallDecision from "./CallDecision.vue";

const props = defineProps<{
  events: EventEntry[];
  updates: { date: string; text: string; url: string }[];
  built: ReturnType<typeof berlinNow>;
}>();
const { reader, update, ready } = useReader();
const clock = ref(props.built);
const attended = ref<string[]>([]);
const upcoming = computed(() => upcomingCalls(props.events, clock.value, attended.value));
const calls = computed(() => upcoming.value.filter(event => !ready.value || !reader.value.calls[callKey(event)]));
const updates = computed(() => props.updates.filter(item => {
  const days = daysUntil(item.date, clock.value.day);
  return days >= 0 && days <= 7 && (!ready.value || !reader.value.dismissed.includes(item.url));
}));
const count = computed(() => calls.value.length + updates.value.length);
const due = computed(() => {
  const first = calls.value[0]?.data.cfp;
  if (!first) return "";
  const days = daysUntil(first, clock.value.day);
  if (!days) return "Due today";
  return days === 1 ? "Due tomorrow" : "Due in " + days + " days";
});
const last = ref<string>();
function dismiss(url: string) {
  last.value = url;
  update(state => ({ ...state, dismissed: [...state.dismissed, url] }));
}
function undo() {
  update(state => {
    const updated = { ...state, calls: { ...state.calls }, dismissed: state.dismissed.filter(url => url !== last.value) };
    if (last.value) delete updated.calls[last.value];
    return updated;
  });
  last.value = undefined;
}
function refresh() {
  clock.value = berlinNow();
  attended.value = readIds("daily-filter:attended");
}
let timer: number;
onMounted(() => {
  refresh();
  timer = window.setInterval(refresh, 60_000);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", refresh);
});
onBeforeUnmount(() => {
  window.clearInterval(timer);
  window.removeEventListener("pageshow", refresh);
  window.removeEventListener("storage", refresh);
});
</script>

<template>
  <details v-if="count || last" class="coming">
    <summary>
      <strong>Coming up</strong>
      <span v-if="count && !updates.length">{{ count }} {{ count === 1 ? 'CFP' : 'CFPs' }}</span>
      <span v-else-if="count">{{ count }} {{ count === 1 ? 'deadline' : 'deadlines' }}</span>
      <span v-else>All handled</span>
      <span v-if="calls[0]" class="soon">· {{ due }}</span>
    </summary>
    <ul class="list">
      <li v-for="event in calls" :key="event.id">
        <div>
          <a :href="withBase('/conferences/#event-' + event.id)">{{ event.data.name }} ↗</a>
          <small>{{ event.data.place }} · {{ deadlineLabel(event.data, "open", clock.day) }}</small>
          <small v-if="event.data.cfpTime">{{ deadlineText(event.data) }} Berlin</small>
        </div>
        <CallDecision :event="event" @chosen="last = callKey(event)" />
      </li>
      <li v-for="item in updates" :key="item.url">
        <div><a :href="item.url">{{ item.text }}</a><small>{{ dateRange(item.date) }}</small></div>
        <button v-if="ready" @click="dismiss(item.url)">Dismiss</button>
      </li>
    </ul>
    <p v-if="last" role="status">Reminder hidden. <button @click="undo">Undo</button></p>
  </details>
</template>

<style scoped>
.coming { margin-top: .85rem; padding: 0 .9rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: .6rem; }
summary { padding: .65rem 0; cursor: pointer; font-size: .93rem; }
summary::marker, .soon { color: #ffd18c; }
summary strong { margin-right: .55rem; }
span, small, p { color: var(--color-muted-foreground); font-size: .85rem; }
small { display: block; }
.list li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .5rem; padding: .65rem 0; }
a { font-weight: 600; text-decoration-color: var(--color-border); }
a:hover { color: var(--color-primary); }
button { font: 600 .88rem var(--font-reading); color: var(--color-primary); cursor: pointer; padding: .35rem; background: transparent; border: 0; }
p { margin: 0 0 .6rem; }
</style>
