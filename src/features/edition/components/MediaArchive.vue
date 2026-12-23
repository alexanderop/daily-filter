<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { reconcileMediaSaves } from "@lib/briefing";
import { withBase } from "@lib/paths";
import { mediaPath, mediaSaveId, type MediaEntry, type MediaKind } from "@lib/media";
import { useReader } from "@lib/useReader";
import PickActions from "./PickActions.vue";

type Card = MediaEntry & { thumbnail: string | null; dateLabel: string };
const props = defineProps<{ kind: MediaKind; entries: Card[] }>();
const { ready, warning, update } = useReader();
onMounted(() => {
  const picks = props.entries.flatMap(({ pickId, url }) => pickId ? [{ id: pickId, url }] : []);
  update(state => reconcileMediaSaves(state, picks));
});
const podcast = props.kind === "podcast";
const label = podcast ? "podcasts" : "videos";
const shows = computed(() => [...new Set(props.entries.map(entry => entry.source))].toSorted());
const show = ref("");
const search = ref("");
const order = ref("newest");
const visible = computed(() => {
  const query = search.value.trim().toLowerCase();
  const results = props.entries.filter(entry =>
    (!show.value || entry.source === show.value) &&
    [entry.title, entry.source, entry.speaker, entry.brief, ...entry.tags].join(" ").toLowerCase().includes(query)
  );
  if (order.value === "shortest") return results.toSorted((a, b) => (a.minutes ?? Infinity) - (b.minutes ?? Infinity));
  if (order.value === "oldest") return results.toSorted((a, b) => a.date.localeCompare(b.date));
  return results;
});
</script>

<template>
  <div class="toolbar">
    <p role="status">
      {{ visible.length }}{{ search.trim() || show ? ' of ' + entries.length : '' }}
      {{ podcast ? 'episode' : 'YouTube video' }}{{ entries.length === 1 ? '' : 's' }}
      <template v-if="podcast && shows.length > 1"> · {{ shows.length }} shows</template>
    </p>
    <div v-if="ready" class="filters">
      <label>
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
        <input v-model="search" type="search" :aria-label="'Search ' + label" :placeholder="'Search ' + label" @keydown.esc="search = ''" />
      </label>
      <select v-if="podcast && shows.length > 1" v-model="show" aria-label="Filter by show">
        <option value="">All shows</option>
        <option v-for="name in shows" :key="name" :value="name">{{ name }}</option>
      </select>
      <select v-model="order" :aria-label="'Sort ' + label">
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="shortest">Shortest first</option>
      </select>
    </div>
  </div>
  <p v-if="warning" role="alert">Browser storage unavailable. Changes may be lost on reload.</p>
  <ul v-if="visible.length" :class="podcast ? 'episodes' : 'card-grid'">
    <li v-for="entry in visible" :key="entry.key">
      <a class="watch" :href="entry.url">
        <div class="preview">
          <img v-if="entry.thumbnail" :src="entry.thumbnail" alt="" width="480" :height="podcast ? 480 : 270" loading="lazy" />
          <svg class="play" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          <span v-if="entry.minutes && !podcast" class="time">{{ entry.minutes }} min</span>
        </div>
        <span v-if="podcast" class="show">
          {{ entry.source }} <span v-if="entry.minutes"> · {{ entry.minutes }} min</span>
        </span>
        <h2>{{ entry.title }}</h2>
      </a>
      <p class="byline">
        <template v-if="!podcast">{{ entry.source }}<span v-if="entry.speaker"> · </span></template>
        <span v-if="entry.speaker">{{ entry.speaker }}</span>
      </p>
      <p v-if="entry.brief" class="brief">{{ entry.brief }}</p>
      <div class="actions">
        <PickActions v-if="!entry.captureId" :id="mediaSaveId(entry)" :title="entry.title" save-only />
        <a :href="withBase(mediaPath(entry))"><span v-if="entry.captureId">Collected · </span><span v-else-if="!entry.pickId">Following · </span><time :datetime="entry.date">{{ entry.dateLabel }}</time></a>
      </div>
    </li>
  </ul>
  <div v-else class="empty">
    <h2>No {{ label }} found</h2>
    <button class="button" @click="search = ''; show = ''">Clear search</button>
  </div>
</template>

<style scoped>
.toolbar, .filters, .actions { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; }
.toolbar, .actions { justify-content: space-between; color: var(--color-muted-foreground); }
.toolbar { margin-bottom: 1.4rem; min-height: 2.75rem; }
p { margin: 0; }
label { position: relative; flex: 1; }
label svg { position: absolute; width: 1.05rem; left: .8rem; top: 50%; transform: translateY(-50%); stroke: currentColor; stroke-width: 2; fill: none; }
input, select {
  border-radius: var(--radius-card);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-foreground);
  font: inherit;
  height: 2.75rem;
  padding-inline: .65rem;
}
input { width: 100%; padding-left: 2.25rem; }
input::placeholder { color: var(--color-muted-foreground); }
select { cursor: pointer; }
input:focus-visible, select:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }
.card-grid { gap: 1.75rem 1.5rem; }
li { display: flex; flex-direction: column; border-bottom: 1px solid var(--color-border); }
.watch { text-decoration: none; }
.preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--color-surface);
  border-radius: var(--radius-card);
  overflow: hidden;
}
img { display: block; width: 100%; height: 100%; object-fit: cover; }
.play, .time { position: absolute; bottom: .7rem; color: white; background: rgb(0 0 0 / 82%); }
.play { left: .7rem; width: 2.25rem; height: 2.25rem; border-radius: 50%; fill: currentColor; padding: .3rem; }
.time { right: .7rem; padding: .17rem .42rem; font: .8rem var(--font-mono); border-radius: .25rem; }
.watch:is(:hover, :focus-visible) .play { background: var(--color-primary); color: var(--color-primary-foreground); }
.watch:is(:hover, :focus-visible) h2 { text-decoration: underline; text-decoration-color: var(--color-primary); }
h2 { margin: .9rem 0 .4rem; font-size: 1.25rem; line-height: 1.25; letter-spacing: -.025em; }
.byline { color: var(--color-primary); font-size: .9rem; font-weight: 600; }
.byline span { color: var(--color-muted-foreground); font-weight: 400; }
.brief { margin-top: .55rem; line-height: 1.5; font-size: .96rem; }
.actions { margin-top: auto; padding-block: .4rem .65rem; font-size: .86rem; }
.actions a { margin-left: auto; padding-block: .52rem; text-decoration-color: var(--color-border); }
.actions a:hover { text-decoration-color: var(--color-primary); }
.empty { padding-block: 3rem; text-align: center; }
.empty button { margin-top: 1rem; }
@media (max-width: 40rem) {
  .filters { width: 100%; gap: .4rem; }
  select { font-size: .88rem; padding-inline: .4rem; }
  .card-grid { gap: 1.25rem; }
  .actions { gap: .2rem; }
}
.episodes { list-style: none; padding: 0; margin: 0; border-top: 1px solid var(--color-border); }
.episodes li { --cover: 8.5rem; --inset: calc(var(--cover) + 1.4rem); min-height: calc(var(--cover) + 3rem); padding-top: 1.3rem; }
.episodes .watch { position: relative; padding-left: var(--inset); }
.episodes .preview { position: absolute; left: 0; top: .15rem; width: var(--cover); aspect-ratio: 1; }
.episodes .play { left: .4rem; bottom: .4rem; width: 1.8rem; height: 1.8rem; }
.show { color: var(--color-primary); font-size: .92rem; font-weight: 600; }
.show span { color: var(--color-muted-foreground); font-weight: 400; }
.episodes h2 { margin: .25rem 0; }
.episodes .byline, .episodes .brief, .episodes .actions { margin-left: var(--inset); }
.episodes .actions { min-height: 3.65rem; }
@media (max-width: 48rem) {
  .filters:has(select + select) { width: 100%; }
}
@media (max-width: 40rem) {
  .filters:has(select + select) label { flex-basis: 100%; }
  .filters select:first-of-type:not(:last-child) { flex: 1; }
  .episodes li { --cover: 4.5rem; --inset: calc(var(--cover) + .85rem); padding-top: 1rem; }
  .episodes .watch { min-height: calc(var(--cover) + .3rem); }
  .episodes h2 { font-size: 1.08rem; }
  .episodes .play { width: 1.45rem; height: 1.45rem; left: .18rem; bottom: .18rem; }
  .episodes .byline, .episodes .brief, .episodes .actions { margin-left: 0; }
  .episodes .byline { margin-top: .5rem; }
  .episodes .show { font-size: .83rem; }
}
</style>
