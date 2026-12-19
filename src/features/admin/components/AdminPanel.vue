<script setup lang="ts">
import { onMounted, ref } from "vue";
import { GITHUB } from "@lib/config";
import { withBase } from "@lib/paths";
import { clearToken, readToken, verifyToken, writeToken } from "@lib/token";
import { tryCatchSync } from "@utils/tryCatch";

type State = "checking" | "signed-out" | "signed-in";

const state = ref<State>("checking");
const login = ref("");
const token = ref("");
const error = ref("");
const busy = ref(false);
const storage = () => tryCatchSync(() => globalThis.localStorage)[1] ?? null;
const createUrl = "https://github.com/settings/personal-access-tokens/new";

async function check(candidate: string | null) {
  if (!candidate) {
    state.value = "signed-out";
    return;
  }
  const verified = await verifyToken(candidate);
  if (verified.ok) {
    login.value = verified.login;
    state.value = "signed-in";
    return;
  }
  error.value = verified.message;
  state.value = "signed-out";
}

async function signIn() {
  error.value = "";
  busy.value = true;
  const candidate = token.value.trim();
  await check(candidate);
  if (state.value === "signed-in") writeToken(storage(), candidate);
  token.value = "";
  busy.value = false;
}

function signOut() {
  clearToken(storage());
  state.value = "signed-out";
}

onMounted(() => check(readToken(storage())));
</script>

<template>
  <div class="panel" aria-live="polite">
    <p v-if="state === 'checking'">Checking the saved token…</p>
    <form v-else-if="state === 'signed-out'" @submit.prevent="signIn">
      <p>
        This site runs on GitHub Pages, so scores are committed from your browser with a
        fine-grained token. Give it <strong>Contents: read and write</strong> on
        <code>{{ GITHUB.repo }}</code> only.
        <a :href="createUrl" target="_blank" rel="noopener">Create a token</a>.
      </p>
      <label for="token">GitHub token</label>
      <input id="token" v-model="token" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" required />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" class="button button-primary" :disabled="busy">{{ busy ? "Checking…" : "Sign in" }}</button>
      <p class="note">The token stays in this browser's storage. Any page on {{ GITHUB.owner }}.github.io can read that storage, which is why the token should only reach this repository.</p>
    </form>
    <template v-else>
      <p>Signed in as <strong>{{ login }}</strong>. Every item on an edition now has a 0–10 score.</p>
      <div class="actions">
        <a class="button button-primary" :href="withBase('/')">Rate today's edition</a>
        <button type="button" class="button" @click="signOut">Sign out</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.panel {
  background: var(--color-surface);
  border-radius: var(--radius-card);
  padding: 1rem 1.25rem;
}
form {
  display: grid;
  gap: 0.6rem;
}
label {
  font-weight: 600;
}
input {
  font: 16px var(--font-mono);
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-card);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-foreground);
}
.error {
  color: var(--color-danger);
  margin: 0;
}
.actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
button {
  justify-self: start;
}
</style>
