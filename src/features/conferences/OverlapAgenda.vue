<script setup lang="ts">
import { computed } from "vue";
import { dateRange, daysUntil } from "@lib/conferences";
import type { Overlap } from "@lib/overlaps";

const props = defineProps<{ ranges: Overlap[]; visible: Set<string>; openCalls: Set<string>; expanded: boolean }>();
const emit = defineEmits<{ expand: [value: boolean] }>();
const days = computed(() => props.ranges.reduce((total, range) => total + daysUntil(range.end, range.start) + 1, 0));

const includesHidden = computed(() => props.ranges.some(range =>
  range.entries.some(event => !props.visible.has(event.id))
));

function toggle(event: Event) {
  if (event.target instanceof HTMLDetailsElement) emit("expand", event.target.open);
}
</script>

<template>
  <details :open="expanded" @toggle="toggle">
    <summary>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4m10-4v4M3 10h18m-14 4h6m-2 3h6" />
      </svg>
      <strong>Date overlaps</strong>
      <span>{{ days }} shared {{ days === 1 ? 'day' : 'days' }}</span>
      <svg class="chevron" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
    </summary>
    <p>Only in-person dates count. We skip meetups you’ve attended. Talk times may differ.<template v-if="includesHidden"> Events outside your filters appear alongside your matches.</template></p>
    <div v-for="range in ranges" :key="range.start" class="row">
      <h3>{{ dateRange(range.start, range.end) }}</h3>
      <ul>
        <li v-for="event in range.entries" :key="event.id">
          <a v-if="visible.has(event.id)" :href="'#event-' + event.id">{{ event.data.name }} <span aria-hidden="true">↓</span></a>
          <strong v-else>{{ event.data.name }}</strong>
          <small>
            {{ event.data.place }}<em v-if="!event.data.verified"> · Tentative</em>
            <span v-if="openCalls.has(event.id)" class="open"> · CFP open</span>
          </small>
        </li>
      </ul>
    </div>
  </details>
</template>

<style scoped>
details { margin-top: .8rem; border: 1px solid var(--color-border); border-radius: .65rem; background: var(--color-surface); }
summary { display: flex; align-items: center; gap: .6rem; padding: .8rem 1rem; cursor: pointer; font-size: .95rem; }
summary::-webkit-details-marker { display: none; }
summary:hover strong, svg, em { color: #ffd18c; }
svg { width: 1.15rem; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
.chevron { margin-left: auto; color: var(--color-muted-foreground); }
details[open] .chevron { transform: rotate(180deg); }
summary span, small, p { color: var(--color-muted-foreground); font-size: .86rem; }
p { margin: 0 1rem .75rem; }
.row { display: grid; grid-template-columns: 11rem 1fr; margin: 0 1rem; padding: .92rem 0; border-top: 1px solid var(--color-border); gap: .6rem; }
h3 { margin: 0; font: 400 .88rem/1.5 var(--font-mono); color: #ffd18c; }
ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .75rem; }
li { font-size: .94rem; line-height: 1.4; }
a { font-weight: 600; text-decoration: none; }
a span, a:hover { color: var(--color-primary); }
a:hover { text-decoration: underline; }
small { display: block; margin-top: .12rem; }
em { font-style: normal; }
.open { color: var(--color-success); white-space: nowrap; }
@media (max-width: 46rem) {
  .row { grid-template-columns: 1fr; }
  ul { grid-template-columns: 1fr; gap: .55rem; }
  summary { padding-inline: .75rem; gap: .45rem; flex-wrap: wrap; }
}
</style>
