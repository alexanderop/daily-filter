<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { withBase } from "@lib/paths";
import { libraryLabels, reconcileMediaSaves, shelf, type LibraryItem, type Shelf } from "@lib/briefing";
import { useReader } from "@lib/useReader";
import { usePicks } from "../usePicks";
import PickList from "./PickList.vue";

const props = defineProps<{ following: LibraryItem[] }>();
const { reader, warning, update } = useReader();
const { picks, failed, reload } = usePicks();
const filter = ref<Shelf | "all">("all");
const labels = { all: "All", ...libraryLabels };
const saved = computed(() => [...(picks.value ?? []), ...props.following]
  .filter(pick => reader.value.decisions[pick.id] === "saved")
  .toSorted((a, b) => b.date.localeCompare(a.date)));
const visible = computed(() => saved.value.filter(pick => filter.value === "all" || shelf(pick) === filter.value));
async function loadLibrary() {
  await reload();
  update(state => reconcileMediaSaves(state, picks.value ?? []));
}
onMounted(loadLibrary);
</script>

<template>
  <div class="filters" role="group" aria-label="Format">
    <button v-for="(label, id) in labels" :key="id" :aria-pressed="filter === id" @click="filter = id">
      {{ label }} <span>{{ id === "all" ? saved.length : saved.filter(pick => shelf(pick) === id).length }}</span>
    </button>
  </div>
  <p v-if="warning" role="alert">Browser storage unavailable. Changes may be lost on reload.</p>
  <p v-if="failed" role="alert">Couldn’t load your library. <button @click="loadLibrary">Try again</button></p>
  <p v-else-if="!picks" class="muted">Loading saved picks…</p>
  <PickList v-else-if="visible.length" :items="visible" library />
  <div v-else class="empty">
    <h2>{{ filter === "all" ? "Your library is empty" : "No saved " + labels[filter].toLowerCase() }}</h2>
    <p v-if="filter === 'book'">Books only make the briefing when two people you follow independently recommend them.</p>
    <p v-else>Choose “Save for later” on any pick to keep it here.</p>
    <a v-if="filter === 'video'" class="button button-primary" :href="withBase('/videos/')">Browse all videos</a>
    <a v-else-if="filter === 'podcast'" class="button button-primary" :href="withBase('/podcasts/')">Browse all podcasts</a>
    <a v-else-if="!saved.length" class="button button-primary" :href="withBase('/')">Browse today’s picks</a>
    <button v-else @click="filter = 'all'">Show all saved picks</button>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: .35rem; margin: 1.35rem 0; }
button { cursor: pointer; padding: .55rem .85rem; background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-foreground); border-radius: .55rem; font: 600 .91rem var(--font-reading); }
button:hover { border-color: var(--color-primary); }
button[aria-pressed=true] { background: var(--color-primary); color: var(--color-primary-foreground); }
span { font: .82rem var(--font-mono); margin-left: .25rem; }
.empty { padding-block: 3rem; text-align: center; border-top: 1px solid var(--color-border); }
.empty p { color: var(--color-muted-foreground); margin: .7rem 0 1.4rem; }
.empty h2 { margin: 0; font-size: 1.35rem; }
</style>
