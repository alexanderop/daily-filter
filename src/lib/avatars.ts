import { readdirSync } from "node:fs";
import { join } from "node:path";
import { withBase } from "./paths";

/**
Avatars live in public/avatars/<id>.<ext>, downloaded by pnpm people:avatars.
Read once per build; a person without a file gets initials instead.
*/
const files = (() => {
  const dir = join(process.cwd(), "public", "avatars");
  const names = readdirSync(dir, { withFileTypes: true }).flatMap(entry => (entry.isFile() ? [entry.name] : []));
  return new Map(names.map(name => [name.replace(/\.\w+$/, ""), name]));
})();

export const avatarFor = (id: string): string | null => {
  const file = files.get(id);
  return file ? withBase(`/avatars/${file}`) : null;
};
