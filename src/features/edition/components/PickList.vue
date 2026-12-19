<script setup lang="ts">
import { dateRange } from "@lib/conferences";
import type { LibraryItem } from "@lib/briefing";
import { withBase } from "@lib/paths";
import { useReader } from "@lib/useReader";
import PickActions from "./PickActions.vue";

defineProps<{ items: LibraryItem[]; library?: boolean }>();
const { decide } = useReader();
</script>

<template>
  <ul class="list">
    <li v-for="pick in items" :key="pick.id" :aria-label="pick.title">
      <div class="meta">
        <strong>{{ pick.format }}</strong><template v-if="pick.minutes"> · {{ pick.minutes }} min{{ pick.format === "book" ? " preview" : "" }}</template>
        <a :href="withBase('/editions/' + pick.date + '/#' + (pick.anchor ?? pick.id))">From {{ dateRange(pick.date) }}</a>
      </div>
      <h3><a :href="pick.url">{{ pick.title }} <span aria-hidden="true">↗</span></a></h3>
      <p>{{ pick.brief }}</p>
      <button v-if="library" :aria-label="'Remove ' + pick.title + ' from library'" @click="decide(pick.id, 'saved')">Remove</button>
      <PickActions v-else :id="pick.id" :title="pick.title" />
    </li>
  </ul>
</template>

<style scoped>
.meta { color: var(--color-muted-foreground); font-size: .85rem; }
strong { color: var(--color-primary); text-transform: capitalize; }
.meta a { margin-left: .7rem; }
h3 { margin: .4rem 0; line-height: 1.35; }
h3 a { text-decoration: none; }
h3 a:hover, button:hover { text-decoration: underline; }
span { font-size: .85rem; color: var(--color-muted-foreground); }
p { margin: .25rem 0; max-width: 78ch; }
button { cursor: pointer; background: none; border: 0; padding: .55rem 0; font: 600 .88rem var(--font-reading); color: var(--color-muted-foreground); }
</style>
