<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import { knowledgeMatches, type KnowledgeEntry } from "@lib/knowledge";
import { withBase } from "@lib/paths";

const props = defineProps<{
  entries: KnowledgeEntry[];
  people: Record<string, string>;
  topics: Record<string, string>;
}>();
const query = ref("");
const origin = ref("all");
const format = ref("all");
const topic = ref("");
const limit = ref(24);
const ready = ref(false);
const topicNames = computed(() => [...new Set(props.entries.flatMap(entry => [...entry.tags, ...entry.topics.map(id => props.topics[id] ?? id)]))].toSorted());
function originMatches(entry: KnowledgeEntry) {
  return origin.value === "all" || (origin.value === "collected" ? Boolean(entry.captureId) : Boolean(entry.edition));
}
function formatMatches(entry: KnowledgeEntry) {
  return format.value === "all" || entry.format === format.value || (format.value === "video" && entry.format === "talk");
}
function topicMatches(entry: KnowledgeEntry) {
  return !topic.value || entry.tags.includes(topic.value) || entry.topics.some(id => (props.topics[id] ?? id) === topic.value);
}
function namesFor(entry: KnowledgeEntry) {
  return [...entry.topics.map(id => props.topics[id] ?? id), ...(entry.person ? [props.people[entry.person] ?? entry.person] : [])];
}
const matches = computed(() => props.entries.filter(entry =>
  originMatches(entry) && formatMatches(entry) && topicMatches(entry)
  && knowledgeMatches(entry, query.value, namesFor(entry))
));
const change = () => { limit.value = 24; };
function filterTopic(value: string) { topic.value = value; change(); }
function clear() { query.value = ""; topic.value = ""; origin.value = "all"; format.value = "all"; change(); }
onMounted(async () => {
  const params = new URLSearchParams(location.search);
  if (params.get("q")) query.value = params.get("q") ?? "";
  if (params.get("tag")) topic.value = params.get("tag") ?? "";
  if (params.get("source") === "collected") origin.value = "collected";
  if (location.hash) {
    const index = matches.value.findIndex(entry => "#" + entry.id === location.hash);
    if (index >= limit.value) {
      limit.value = index + 1;
      await nextTick();
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }
  ready.value = true;
});
</script>

<template>
  <section aria-labelledby="knowledge-title">
    <div class="top">
      <div>
        <h2 id="knowledge-title">Knowledge archive</h2>
        <p>Collected links and past Daily picks, in one searchable place.</p>
      </div>
      <span class="count">{{ entries.filter(entry => entry.captureId).length }} collected</span>
    </div>
    <div v-if="ready" class="toolbar">
      <label class="search">
        <span class="label">Search the archive</span>
        <input v-model="query" type="search" placeholder="Search title, author, summary or topic…" @input="change" />
      </label>
      <div class="filters">
        <label><span class="label">Origin</span><select v-model="origin" @change="change">
          <option value="all">Everything</option><option value="collected">Collected</option><option value="daily">Daily picks</option>
        </select></label>
        <label><span class="label">Format</span><select v-model="format" @change="change">
          <option value="all">All formats</option><option value="article">Articles</option><option value="video">Video &amp; talks</option><option value="podcast">Podcasts</option><option value="book">Books</option>
        </select></label>
        <label><span class="label">Topic</span><select v-model="topic" @change="change">
          <option value="">All topics</option><option v-for="name in topicNames" :key="name" :value="name">{{ name }}</option>
        </select></label>
      </div>
      <p class="meta" role="status">{{ matches.length }} of {{ entries.length }} resources</p>
    </div>
    <ul class="resources">
      <li v-for="entry in matches.slice(0, limit)" :id="entry.id" :key="entry.id">
        <div class="meta line">
          <span v-if="entry.captureId" class="pill">Collected</span>
          <span>{{ entry.format }}</span><span>{{ entry.source }}</span>
          <span v-if="entry.author">{{ entry.author }}</span>
          <span v-if="entry.minutes">{{ entry.minutes }} min</span>
          <time :datetime="entry.date">{{ entry.date }}</time>
        </div>
        <a class="title" :href="entry.url">{{ entry.title }}</a>
        <p>{{ entry.brief }}</p>
        <details v-if="entry.summary && entry.summary !== entry.brief">
          <summary>Summary</summary>
          <p class="summary">{{ entry.summary }}</p>
        </details>
        <div class="line tags">
          <button v-for="tag in entry.tags" :key="tag" type="button" @click="filterTopic(tag)">{{ tag }}</button>
          <a v-for="id in entry.topics" :key="id" :href="withBase('/topics/' + id + '/')">{{ topics[id] ?? id }} ↗</a>
          <a v-if="entry.person" :href="withBase('/people/' + entry.person + '/')">{{ people[entry.person] ?? entry.person }} ↗</a>
        </div>
        <a v-if="entry.edition" class="edition" :href="withBase('/editions/' + entry.edition.date + '/#' + entry.edition.item)">Original Daily · {{ entry.edition.date }}</a>
      </li>
    </ul>
    <p v-if="!matches.length">No matching resources. <button class="button" @click="clear">Clear filters</button></p>
    <button v-if="matches.length > limit" class="button more" type="button" @click="limit += 24">Show more ({{ matches.length - limit }} remaining)</button>
    <noscript><p>Search needs JavaScript. <a :href="withBase('/library.md')">Read the full Markdown archive.</a></p></noscript>
  </section>
</template>

<style scoped>
.top, .line, .filters { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem .7rem; }
.top { justify-content: space-between; padding-top: 1.5rem; border-top: 1px solid var(--color-border); }
h2 { margin: 0; font-size: 1.55rem; }
p { margin: .35rem 0; }
.top p, .meta, .edition, .label { color: var(--color-muted-foreground); }
.count, .pill { font: 600 .8rem var(--font-reading); color: var(--color-primary); padding: .18rem .5rem; border-radius: .25rem; border: 1px solid var(--color-border); }
.toolbar { padding: .8rem; margin-block: 1.2rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-card); }
.label { display: block; font-size: .82rem; padding-bottom: .2rem; }
input, select { font: inherit; background: var(--color-background); border: 1px solid var(--color-border); border-radius: .4rem; color: var(--color-foreground); min-height: 44px; padding: .5rem; width: 100%; }
input:focus-visible, select:focus-visible { outline: 2px solid var(--color-focus-ring); }
.search { display: block; }
.filters { margin-top: .65rem; }
.filters label { flex: 1 1 9rem; }
.meta { font-size: .82rem; }
.resources { list-style: none; padding: 0; margin: 0; }
.resources > li { border-top: 1px solid var(--color-border); padding: 1rem 0; scroll-margin-top: 6rem; }
.resources > li:target { background: var(--color-surface); }
.title { display: block; font-weight: 700; font-size: 1.18rem; line-height: 1.35; text-decoration: none; margin-block: .35rem; }
.title:hover { text-decoration: underline; }
details { margin-block: .4rem; font-size: .9rem; }
summary { color: var(--color-primary); cursor: pointer; }
.summary { white-space: pre-wrap; overflow-wrap: anywhere; }
.tags { margin: .5rem 0; }
.tags button, .tags a { font: .82rem var(--font-reading); color: var(--color-muted-foreground); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: .35rem; padding: .3rem .55rem; text-decoration: none; cursor: pointer; }
.tags button:hover, .tags a:hover { color: var(--color-primary); }
.edition { font-size: .82rem; }
.more { margin: .7rem 0; }
</style>
