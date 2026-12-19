<script setup lang="ts">
import { computed } from "vue";
import { dateRange, deadlineLabel, deadlineText, eventDates, type CallState, type EventEntry } from "@lib/conferences";
import { appearanceLabel, type Overlap } from "@lib/overlaps";
import CallDecision from "./CallDecision.vue";
import { withBase } from "@lib/paths";

const props = defineProps<{ event: EventEntry; overlaps: Overlap[]; state: CallState; today: string; attended: boolean; ready: boolean }>();
defineEmits<{ attendance: [] }>();
const { id, data } = props.event;
const shared = computed(() => props.overlaps
  .filter(range => range.entries.some(entry => entry.id === id))
  .map(range => ({
    dates: dateRange(range.start, range.end),
    others: range.entries.filter(entry => entry.id !== id),
  })));
const overlapCount = computed(() => new Set(shared.value.flatMap(item => item.others.map(other => other.id))).size);
const crowded = computed(() => shared.value.length > 2 || overlapCount.value > 3);
const marks: Record<string, string> = {
  dwx: "dwx.png", "wearedevelopers-na": "wearedevelopers.svg", wearedevelopers: "wearedevelopers.svg", tacon: "summit-community.png",
  "vuejs-amsterdam": "vue-amsterdam.svg", "qs-tag": "qs-tag.svg", madvue: "madvue.png",
  pragvue: "pragvue.svg", "technical-summit": "technical-summit.svg", asqf: "asqf.png",
  "frontend-nation": "frontend-nation.png", "frontend-queens": "frontend-queens.png",
  "vue-talks": "vue-talks.png", "vue-kenya": "vue-kenya.svg", "munich-typescript": "munich-typescript.svg",
};
const abbreviations: Record<string, string> = { jsnation: "JS", devdays: "DD", "vuejs-nation": "VN", "copilot-dev-days": "GH" };
const words = data.name.match(/[A-Z0-9]/g)?.slice(0, 2).join("");
const initials = abbreviations[id] ?? (words?.length === 2 ? words : data.name.slice(0, 2));
const years = [...new Set(data.appearances?.map(talk => talk.date.slice(0, 4)))].toSorted().join(", ");
const open = computed(() => props.state === "open");
const deadline = computed(() => deadlineLabel(data, props.state, props.today));
const notice = computed(() => {
  if (data.notice) return data.notice;
  if (!data.cfp && data.cfpOpenAsOf) return "Last confirmed open " + dateRange(data.cfpOpenAsOf);
  return "";
});
</script>

<template>
  <li :id="'event-' + id" :class="['event', state]" :aria-labelledby="'name-' + id">
    <div v-if="open" class="top">
      <span class="status">CFP open</span>
      <span class="remaining" :class="{ urgent: deadline.startsWith('Closes') }">{{ deadline }}</span>
    </div>
    <div class="identity">
      <div v-if="marks[id] || open || years" class="mark" :class="id" aria-hidden="true">
        <img v-if="marks[id]" :src="withBase('/conferences/' + marks[id])" alt="" width="44" height="44">
        <svg v-else-if="id === 'ddd-europe'" viewBox="0 0 40 40" fill="currentColor">
          <path d="m20 3 15 8-15 8-15-8Z" /><path opacity=".6" d="m4 13 15 8v16L4 29Z" /><path opacity=".8" d="m36 13-15 8v16l15-8Z" />
        </svg>
        <template v-else>{{ initials }}</template>
      </div>
      <div>
        <h3 :id="'name-' + id">
          <a v-if="data.url" :href="data.url">{{ data.name }} <span aria-hidden="true">↗</span></a>
          <template v-else>{{ data.name }}</template>
        </h3>
        <p class="meta">
          <template v-if="!data.schedule">{{ data.place }}{{ data.online && data.place !== "Online" ? " + online" : "" }} · </template>
          {{ eventDates(data) }}
        </p>
      </div>
    </div>
    <component :is="crowded ? 'details' : 'div'" v-if="shared.length" class="shared">
      <component :is="crowded ? 'summary' : 'strong'">
        {{ data.verified ? "Overlaps" : "Possible overlaps" }}<template v-if="crowded"> with {{ overlapCount }} {{ overlapCount === 1 ? 'event' : 'events' }}</template>
      </component>
      <p v-for="item in shared" :key="item.dates">{{ item.dates }} · {{ item.others.map(appearanceLabel).join(", ") }}</p>
    </component>
    <div class="context">
      <span v-if="data.community">Community · </span>{{ data.focus.join(" · ") }}
      <a v-if="data.channel" :href="withBase('/topics/' + data.channel + '/')">Past talks</a>
    </div>
    <p v-if="open && data.pitch" class="idea">
      <strong>Talk idea</strong> {{ data.pitch.idea }}
      <a :href="data.pitch.post.url" :title="data.pitch.post.title" :aria-label="'Your post: ' + data.pitch.post.title">Your post ↗</a>
    </p>
    <p v-if="(state === 'unknown' || open) && notice" class="notice">
      {{ notice }} <a v-if="data.newsUrl" :href="data.newsUrl">Update ↗</a>
    </p>
    <div class="history">
      <details v-if="years">
        <summary>Spoke here in {{ years }}</summary>
        <ul>
          <li v-for="talk in data.appearances" :key="talk.title">
            <time :datetime="talk.date">{{ dateRange(talk.date) }}</time>
            <a :href="talk.url">{{ talk.title }}</a>
          </li>
        </ul>
      </details>
      <button v-else-if="ready" :aria-pressed="attended" :aria-label="'Attended ' + data.name + ' before'" @click="$emit('attendance')">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
          <rect x="2" y="2" width="16" height="16" rx="4" /><path v-if="attended" d="m5 10 3 3 7-7" />
        </svg>
        {{ data.community ? "Been here before · Hide meetup" : "Been here before" }}
      </button>
    </div>
    <CallDecision v-if="open" :event="event" />
    <div v-if="open" class="action">
      <div>
        <span>{{ data.cfp ? "Apply by" : "Checked open" }}</span>
        <strong>{{ deadlineText(data) || dateRange(data.cfpOpenAsOf ?? today) }}</strong>
      </div>
      <a class="button button-primary" :href="data.cfpUrl" :aria-label="'Apply to ' + data.name">Apply <span aria-hidden="true">↗</span></a>
    </div>
    <div v-else class="state">
      <span class="status">{{ deadline }}</span>
      <small v-if="state === 'closed' && !data.verified && !data.cfpOpenAsOf">Unverified deadline</small>
      <a v-if="state === 'unknown' && (data.cfpUrl || data.url)" :href="data.cfpUrl ?? data.url">Check site ↗</a>
    </div>
  </li>
</template>

<style scoped>
.event { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: start; column-gap: 1rem; padding: 1.15rem 0; border-top: 1px solid var(--color-border); }
.event:target { outline: 2px solid var(--color-primary); outline-offset: .22rem; }
.shared { grid-column: 1; border-left: 2px solid #ffd18c; margin-top: .8rem; padding-left: .65rem; font-size: .87rem; line-height: 1.5; }
.shared strong, .shared summary { color: #ffd18c; font-weight: 600; }
.shared summary { padding: .25rem 0; min-height: auto; }
.shared p + p { margin-top: .25rem; }
.event.open { gap: 0; display: flex; flex-direction: column; align-items: stretch; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: .9rem; padding: 1.2rem 1.35rem; }
.top, .identity, .action, button, .status { display: flex; align-items: center; gap: .55rem; }
.top, .action { justify-content: space-between; }
.top { margin-bottom: 1rem; }
.status, .remaining { font-size: .86rem; font-weight: 600; color: var(--color-muted-foreground); }
.status::before { content: ""; height: .48rem; width: .48rem; border-radius: 50%; background: currentColor; }
.remaining.urgent { color: #ffd18c; }
.open .status { color: var(--color-success); }
.unknown .status { color: #ffd18c; }
.remaining { font: .85rem var(--font-mono); color: var(--color-foreground); }
.identity { gap: .8rem; }
.mark { display: grid; place-items: center; background: var(--color-background); width: 2.8rem; aspect-ratio: 1; border-radius: .55rem; overflow: hidden; flex: none; font-size: 1.2rem; font-weight: 700; }
.mark img { width: 100%; height: 100%; object-fit: contain; }
.dwx img, .wearedevelopers img, .wearedevelopers-na img, .qs-tag img, .asqf img { padding: .3rem; }
.qs-tag { background: #32578d; }
.ddd-europe { color: #ba9eff; padding: .24rem; }
.jsnation { color: #26241e; background: #f7da50; place-items: end; padding-right: .25rem; font-size: 1.45rem; line-height: 1.3; }
.vuejs-nation { color: var(--color-success); }
.devdays { color: #82e1fa; font-family: var(--font-mono); }
h3 { font-size: 1.08rem; margin: 0; line-height: 1.25; }
.open h3 { font-size: 1.22rem; letter-spacing: -.02em; }
h3 span { font-size: .85rem; color: var(--color-muted-foreground); }
a { text-decoration: none; }
a:hover { text-decoration: underline; text-underline-offset: .22em; }
p { margin: 0; }
.meta, .context, .notice, .history, .state a, .action div span { color: var(--color-muted-foreground); font-size: .87rem; line-height: 1.5; }
.meta { margin-top: .2rem; }
.context, .notice, .history { grid-column: 1; }
.context { margin-top: .35rem; }
.open .context { margin-top: .85rem; color: var(--color-muted-foreground); }
.context a { margin-left: .65rem; }
.context a, .idea a, .notice a, summary, .state a { color: var(--color-primary); }
.idea, .notice { margin-top: .4rem; }
.idea { font-size: .97rem; line-height: 1.5; margin-bottom: .45rem; }
.idea strong { color: var(--color-foreground); margin-right: .25rem; }
.idea a { white-space: nowrap; font-size: .85rem; }
.history { margin-top: auto; }
summary, button { cursor: pointer; padding: .48rem 0; font: inherit; }
button { color: inherit; background: none; border: 0; }
button svg { width: 1rem; height: 1rem; }
button[aria-pressed=true], button:hover, summary { color: var(--color-foreground); }
button[aria-pressed=true] svg, summary::marker { color: var(--color-primary); }
.history ul { list-style: none; padding: 0; }
.history li { margin: .25rem 0 .65rem; }
.history a { display: block; color: var(--color-foreground); text-decoration: underline; text-underline-offset: 3px; }
.action { flex-wrap: wrap; border-top: 1px solid var(--color-border); padding-top: .85rem; margin-top: .55rem; }
.action div { display: grid; }
.action strong { font-size: .96rem; }
.open .notice { margin: 0 0 .45rem; }
.action .button { padding: .5rem 1.25rem; }
.action .button:hover { background: var(--color-primary-hover); text-decoration: none; }
.state { grid-column: 2; grid-row: 1 / span 3; text-align: right; }
.state small { color: var(--color-muted-foreground); font-size: .79rem; }
.state a { display: inline-block; margin-top: .35rem; }
@media (max-width: 38rem) {
  .event { display: flex; flex-direction: column; gap: 0; }
  .event.open { padding: 1rem; }
  .state { order: -1; display: flex; align-items: center; justify-content: space-between; width: 100%; margin-bottom: .65rem; }
  .state a { margin: 0; }
  .state { flex-wrap: wrap; gap: .25rem; }
  .meta { text-wrap: pretty; }
  .history button, summary { min-height: 44px; padding-block: .7rem; }
}
</style>
