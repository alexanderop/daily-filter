import { ref } from "vue";
import { z } from "zod";
import { pickSchema, type PickSummary } from "@lib/briefing";
import { withBase } from "@lib/paths";
import { tryCatch } from "@utils/tryCatch";

async function load() {
  const response = await fetch(withBase("/picks.json"));
  if (!response.ok) throw new Error("Cannot load picks");
  return z.array(pickSchema).parse(await response.json());
}

export function usePicks() {
  const picks = ref<PickSummary[]>();
  const failed = ref(false);
  async function reload() {
    failed.value = false;
    const [error, data] = await tryCatch(load());
    if (error) failed.value = true;
    else picks.value = data;
  }
  return { picks, reload, failed };
}
