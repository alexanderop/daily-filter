<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  beenThere, berlinNow, callState, dateRange, groupConferences, headings, inPersonEvents, inRegion,
  regions, states, type Region, type EventEntry, type CallState,
} from "@lib/conferences";
import { readIds, useReader } from "@lib/useReader";
import { withBase } from "@lib/paths";
import { tryCatchSync } from "@utils/tryCatch";
import { findOverlaps } from "@lib/overlaps";
import OverlapAgenda from "./OverlapAgenda.vue";
import EventCard from "./EventCard.vue";

type Channel = { id: string; name: string; talks: { text: string; url?: string; date: string }[] };
const props = defineProps<{ events: EventEntry[]; channels: Channel[]; built: ReturnType<typeof berlinNow> }>();
const clock = ref(props.built);
const today = computed(() => clock.value.day);
const ready = ref(false);
const filter = ref<"all" | CallState>("all");
const region = ref<Region>("all");
const regionLabels = { all: "All regions", europe: "Europe", usa: "USA" };
const returning = ref(false);
const expanded = ref(false);
const query = ref("");
const attended = ref<string[]>([]);
const storageWarning = ref(false);
const { warning } = useReader();
const key = "daily-filter:attended";
const labels = { all: "All", open: "Open", unknown: "To check", closed: "Closed", past: "Past" };
const eligible = computed(() => inPersonEvents(props.events, attended.value));
const catalog = computed(() => inRegion(eligible.value, region.value));
const channels = computed(() => props.channels.filter(channel =>
  catalog.value.some(event => event.data.channel === channel.id)
));
const meetupIds = new Set(props.events.filter(event => event.data.community).map(event => event.id));
const hiddenMeetups = computed(() => attended.value.filter(id => meetupIds.has(id)));
const justHidden = ref(false);
const undoButton = ref<HTMLButtonElement>();
const attendedEvents = computed(() => eligible.value.filter(event => beenThere(event, attended.value)));
const visited = computed(() => inRegion(attendedEvents.value, region.value));
const searchResults = computed(() => {
  const events = returning.value ? attendedEvents.value : eligible.value;
  const term = query.value.trim().toLowerCase();
  return events.filter(({ data }) =>
    [data.name, data.place, ...data.focus, data.pitch?.idea].join(" ").toLowerCase().includes(term)
  );
});
const matches = computed(() => inRegion(searchResults.value, region.value));
const regionOptions = computed(() => {
  const results = searchResults.value.filter(event =>
    filter.value === "all" || callState(event.data, today.value, clock.value.time) === filter.value
  );
  return regions.map(id => ({ id, label: regionLabels[id], count: inRegion(results, id).length }));
});
const groups = computed(() => groupConferences(matches.value, today.value, clock.value.time));
const options = computed(() => [
  { id: "all" as const, count: matches.value.length },
  ...states.map(id => ({ id, count: groups.value[id].length })).filter(option =>
    option.id !== "past" || option.count || filter.value === "past"
  ),
]);
const sections = computed(() => states
  .filter(state => filter.value === "all" || filter.value === state)
  .map(state => ({ state, events: groups.value[state] }))
  .filter(section => section.events.length));
const count = computed(() => sections.value.reduce((sum, section) => sum + section.events.length, 0));

const overlaps = computed(() => findOverlaps(catalog.value, today.value));
const openCalls = computed(() => new Set(catalog.value
  .filter(({ data }) => callState(data, today.value, clock.value.time) === "open")
  .map(event => event.id)));
const visible = computed(() => new Set(sections.value.flatMap(section => section.events.map(event => event.id))));
const agenda = computed(() => overlaps.value.filter(range => range.entries.some(event => visible.value.has(event.id))));

// Keep the view when following an application link and navigating back.
// Individual attendance marks and search terms never go into the URL.
function restoreFilters() {
  const params = new URLSearchParams(location.search);
  filter.value = states.find(state => state === params.get("cfp")) ?? "all";
  region.value = regions.find(id => id === params.get("region")) ?? "all";
  returning.value = params.has("returning");
  expanded.value = params.has("overlaps");
}
watch([filter, region, returning, expanded], () => {
  const url = new URL(location.href);
  if (filter.value === "all") url.searchParams.delete("cfp");
  else url.searchParams.set("cfp", filter.value);
  if (region.value === "all") url.searchParams.delete("region");
  else url.searchParams.set("region", region.value);
  if (returning.value) url.searchParams.set("returning", "1");
  else url.searchParams.delete("returning");
  if (expanded.value) url.searchParams.set("overlaps", "1");
  else url.searchParams.delete("overlaps");
  history.replaceState(history.state, "", url);
});

async function toggleAttendance(id: string) {
  attended.value = attended.value.includes(id)
    ? attended.value.filter(value => value !== id)
    : [...attended.value, id];
  const [error] = tryCatchSync(() => localStorage.setItem(key, JSON.stringify(attended.value)));
  storageWarning.value = Boolean(error);
  justHidden.value = meetupIds.has(id) && attended.value.includes(id);
  if (justHidden.value) {
    await nextTick();
    undoButton.value?.focus({ preventScroll: true });
  }
}
function undoMeetup() {
  const id = hiddenMeetups.value.at(-1);
  if (id) void toggleAttendance(id);
}
function reset() {
  filter.value = "all";
  region.value = "all";
  query.value = "";
  returning.value = false;
}
function refresh() {
  clock.value = berlinNow();
  if (!storageWarning.value) attended.value = readIds(key);
}
let timer: number;
onMounted(() => {
  restoreFilters();
  refresh();
  ready.value = true;
  window.addEventListener("pageshow", refresh);
  window.addEventListener("popstate", restoreFilters);
  window.addEventListener("storage", refresh);
  timer = window.setInterval(() => { clock.value = berlinNow(); }, 60000);
});
onBeforeUnmount(() => {
  window.removeEventListener("pageshow", refresh);
  window.removeEventListener("popstate", restoreFilters);
  window.removeEventListener("storage", refresh);
  window.clearInterval(timer);
});
</script>

<template>
  <div class="board">
    <div class="intro">
      <div>
        <h1 class="page-title">Conferences</h1>
        <p class="muted">{{ dateRange(today) }} · Deadlines in Berlin time</p>
      </div>
      <a v-if="channels.length" href="#recordings">Recorded talks <span aria-hidden="true">↓</span></a>
    </div>

    <div v-if="ready" class="controls">
      <div class="filters" role="group" aria-label="CFP status">
        <button v-for="option in options" :key="option.id" :aria-pressed="filter === option.id" @click="filter = option.id">
          {{ labels[option.id] }} <span>{{ option.count }}</span>
        </button>
      </div>
      <div class="filters" role="group" aria-label="Region">
        <button v-for="option in regionOptions" :key="option.id" :aria-pressed="region === option.id" @click="region = option.id">
          {{ option.label }} <span>{{ option.count }}</span>
        </button>
      </div>
      <button class="visited" :aria-pressed="returning" @click="returning = !returning">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z" /><path d="m9 9 2 2 4-4" /></svg>
        Been there <span>{{ visited.length }}</span>
      </button>
      <label class="search">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
        <input v-model="query" type="search" aria-label="Search conferences by name, city or topic" placeholder="Name, city or topic" @keydown.esc="query = ''">
      </label>
    </div>
    <p v-if="returning" class="note">In-person conferences from <a href="https://alexop.dev/talks/">alexop.dev</a> and those you marked on this device.</p>
    <div v-if="hiddenMeetups.length" class="undo" :class="{ floating: justHidden }" @keydown.esc="justHidden = false">
      <span role="status">{{ hiddenMeetups.length }} {{ hiddenMeetups.length === 1 ? 'meetup' : 'meetups' }} hidden</span>
      <button ref="undoButton" @click="undoMeetup">Undo last mark</button>
      <button v-if="justHidden" aria-label="Dismiss" @click="justHidden = false">×</button>
    </div>
    <p v-if="storageWarning || warning" role="alert">Storage unavailable. Changes may be lost on reload.</p>
    <OverlapAgenda v-if="agenda.length" :ranges="agenda" :visible="visible" :open-calls="openCalls" :expanded="expanded" @expand="expanded = $event" />
    <p v-else-if="count && expanded" class="note">No shared in-person dates found. Meetups you’ve attended are excluded.</p>
    <div role="status" class="sr-only">{{ count }} events shown</div>
    <div v-if="!count" class="empty">
      <h2>No matching events</h2>
      <button class="button" @click="reset">Clear filters</button>
    </div>
    <section v-for="section in sections" :key="section.state" :aria-labelledby="section.state">
      <div class="section-head">
        <h2 :id="section.state">{{ headings[section.state] }}</h2>
        <span>{{ section.state === "open" ? "By deadline" : "By event date" }}</span>
      </div>
      <ul class="events" :class="section.state">
        <EventCard
          v-for="event in section.events" :key="event.id" :event="event" :state="section.state"
          :overlaps="overlaps" :today="today" :attended="attended.includes(event.id)" :ready="ready" @attendance="toggleAttendance(event.id)"
        />
      </ul>
    </section>
    <p class="note">Online-only events and meetups you’ve attended are hidden. All deadlines are in Berlin time. If no time is listed, check the organizer’s cutoff. “To check” means the call hasn’t been confirmed open. Applied and Pass hide reminders on Today. Select again to undo. Decisions and attendance stay on this device.</p>
    <section v-if="channels.length" id="recordings" aria-labelledby="recordings-title">
      <h2 id="recordings-title" class="section-label">Latest recorded talks</h2>
      <ul class="list">
        <li v-for="channel in channels" :key="channel.id">
          <a class="channel" :href="withBase('/topics/' + channel.id + '/')">{{ channel.name }}</a>
          <ul>
            <li v-for="talk in channel.talks" :key="talk.url ?? talk.text">
              <a v-if="talk.url" :href="talk.url">{{ talk.text }}</a>
              <template v-else>{{ talk.text }}</template>
              <span class="muted"> · {{ talk.date }}</span>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.intro, .section-head, .filters, button, .search { display: flex; align-items: center; }
.intro, .section-head { justify-content: space-between; gap: .75rem; flex-wrap: wrap; }
.intro { margin: 2.5rem 0 1.5rem; }
h1 { margin: 0 0 .45rem; }
.intro p, .intro a { margin: 0; font-size: .94rem; }
.intro a { color: var(--color-primary); text-decoration: none; }
.intro a:hover { text-decoration: underline; }
.controls { display: grid; grid-template-columns: auto 1fr auto; gap: .75rem; }
.filters:first-child { grid-column: span 2; }
.list ul { margin: .5rem 0 0; padding-left: 1.1rem; font-size: .94rem; }
.list a { text-decoration-color: var(--color-border); text-underline-offset: 3px; }
.channel { color: var(--color-primary); font-weight: 600; }
.filters, .search, .visited {
  border-radius: .65rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: .2rem;
  min-height: 3rem;
}
.filters { gap: .15rem; }
button, .search { font: 600 .91rem var(--font-reading); gap: .45rem; color: var(--color-foreground); }
button { padding: .55rem .8rem; cursor: pointer; justify-content: center; }
.filters button { flex: auto; background: transparent; border: 0; border-radius: .45rem; }
button span, .section-head span { font: .81rem var(--font-mono); color: var(--color-muted-foreground); }
button:hover { color: var(--color-primary); }
.filters button[aria-pressed=true] { background: var(--color-primary); color: var(--color-primary-foreground); }
button[aria-pressed=true] span { color: inherit; }
.visited { padding-inline: .85rem; }
.visited[aria-pressed=true] { color: var(--color-primary); border-color: currentColor; }
svg { flex: none; width: 1.1rem; height: 1.1rem; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
.search { grid-column: span 2; padding: 0 .8rem; color: var(--color-muted-foreground); }
input { font: 400 .96rem var(--font-reading); padding: .55rem 0; background: none; border: none; width: 100%; color: var(--color-foreground); }
input::placeholder { color: var(--color-muted-foreground); }
.search:focus-within { outline: 2px solid var(--color-primary); }
input:focus { outline: none; }
.section-head { margin: 2rem 0 1rem; }
.section-head h2, .empty h2 { font-size: 1.25rem; letter-spacing: -.02em; margin: 0; }
.events { list-style: none; margin: 0; padding: 0; }
.open { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
.note { margin: 1rem 0; }
.undo { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; color: var(--color-muted-foreground); font-size: .88rem; margin-top: .65rem; }
.undo button { color: var(--color-primary); background: transparent; padding: .5rem .3rem; border: 0; }
.undo button:hover { text-decoration: underline; }
.undo.floating { position: fixed; z-index: 5; inset: auto .5rem 1rem; margin-inline: auto; width: fit-content; padding: .25rem .75rem; background: var(--color-surface-muted); border: 1px solid var(--color-border); border-radius: .65rem; box-shadow: 0 .25rem 1rem #0005; }
.empty { padding-block: 3rem; display: grid; justify-items: center; gap: 1rem; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 52rem) {
  .controls { grid-template-columns: auto 1fr; gap: .55rem; }
  .filters { grid-column: span 2; }
  .search { grid-column: auto; }
  .filters button { padding: .6rem .25rem; }
  .intro { margin: 1.5rem 0 1rem; }
  input { font-size: 1rem; }
}
@media (max-width: 46rem) {
  .open { grid-template-columns: 1fr; }
  .intro { position: relative; }
  .intro a { position: absolute; right: 0; top: .48rem; font-size: .83rem; }
  .controls { gap: .5rem; }
  .visited { padding-inline: .55rem; }
  button { font-size: .84rem; gap: .25rem; padding-inline: .5rem; }
  .filters { flex-wrap: wrap; }
  .search { padding-inline: .5rem; }
  .section-head { margin: 1.6rem 0 .85rem; }
  .section-head span { font-size: .74rem; }
}
@media (max-width: 22rem) {
  .intro a { position: static; }
  .filters button { font-size: .77rem; }
  .search input { width: 100%; }
}
</style>
