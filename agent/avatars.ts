/**
Downloads each person's avatar to public/avatars/<id>.<ext>, so the site never
loads images from other hosts: pnpm people:avatars (--force refreshes).
*/
import { personSchema } from "@lib/schema";
import { hasAvatar, saveAvatar } from "./lib/avatar-file";
import { loadDir } from "./lib/content";

const force = process.argv.includes("--force");
const { entries } = await loadDir("people", personSchema);
for (const person of entries) {
  if (!force && (await hasAvatar(person.id))) continue;
  console.log(await saveAvatar(person.id, person.data.links));
}
