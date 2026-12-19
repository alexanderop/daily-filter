<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useFeedback } from "../client/store";

const props = defineProps<{ date: string }>();
const store = useFeedback();

onMounted(() => store.register(props.date, "", undefined));

const text = computed(() => {
  const count = store.pendingCount.value;
  if (store.state.status === "saving") return "Committing to GitHub…";
  if (store.state.status === "error") return `${store.state.message}. Your ${count} rating${count === 1 ? " is" : "s are"} kept on this device.`;
  if (store.state.status === "saved" && count === 0) return store.state.message;
  if (count === 0) return "Score items from 0 to 10. Nothing is saved until you commit.";
  return `${count} rating${count === 1 ? "" : "s"} not committed yet`;
});
</script>

<template>
  <div v-if="store.state.session.state === 'admin'" class="save-bar">
    <div class="inner">
      <p role="status" :class="{ error: store.state.status === 'error' }">
        {{ text }}
        <a v-if="store.state.status === 'saved' && store.state.commitUrl" :href="store.state.commitUrl">View commit</a>
      </p>
      <span class="who">Signed in as {{ store.state.session.login }}</span>
      <button
        type="button"
        class="button button-primary"
        :disabled="store.pendingCount.value === 0 || store.state.status === 'saving'"
        @click="store.save()"
      >
        Save to GitHub
      </button>
    </div>
  </div>
</template>

<style scoped>
.save-bar {
  position: fixed;
  inset: auto 0 0 0;
  z-index: 6;
  background: var(--color-surface);
  border-top: 2px solid var(--color-primary);
}
.inner {
  max-width: var(--container-max-width);
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  min-height: 4rem;
}
p {
  flex: 1 1 14rem;
  margin: 0;
}
.error {
  color: var(--color-danger);
}
.who {
  font-size: 0.85rem;
  color: var(--color-muted-foreground);
}
</style>
