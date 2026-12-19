import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parse as parseYaml, parseDocument, stringify } from "yaml";
import type { z } from "zod";
import { tryCatch, tryCatchSync } from "@utils/tryCatch";

export const CONTENT_DIR = join(import.meta.dirname, "..", "..", "content");

export interface Loaded<T> {
  id: string;
  data: T;
  body: string;
}

export interface LoadResult<T> {
  entries: Loaded<T>[];
  problems: string[];
}

/** Astro treats plain ISO timestamps as Date objects. Keep all string values quoted. */
export function markdown(data: unknown, body: string) {
  const yaml = stringify(data, { lineWidth: 0, defaultStringType: "QUOTE_DOUBLE", defaultKeyType: "PLAIN" });
  return `---\n${yaml}---\n${body.trim()}\n`;
}

export function splitFrontmatter(text: string): { yaml: string; body: string } | null {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return match ? { yaml: match[1], body: match[2] } : null;
}

/**
Reads every `*.md` in a content folder and parses its frontmatter with the
same schema the site build uses.
*/
export async function loadDir<T>(dir: string, schema: z.ZodType<T>): Promise<LoadResult<T>> {
  const [missing, names] = await tryCatch(readdir(join(CONTENT_DIR, dir)));
  if (missing) return { entries: [], problems: [] };
  const entries: Loaded<T>[] = [];
  const problems: string[] = [];
  for (const name of names.filter(file => file.endsWith(".md")).toSorted()) {
    const id = name.slice(0, -3);
    const where = `content/${dir}/${name}`;
    const parts = splitFrontmatter(await readFile(join(CONTENT_DIR, dir, name), "utf8"));
    if (!parts) {
      problems.push(`${where}: missing --- frontmatter ---`);
      continue;
    }
    const [yamlError, raw] = tryCatchSync(() => parseYaml(parts.yaml));
    if (yamlError) {
      problems.push(`${where}: ${yamlError.message}`);
      continue;
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      problems.push(...parsed.error.issues.map(issue => `${where}: ${issue.path.join(".") || "(root)"} ${issue.message}`));
      continue;
    }
    entries.push({ id, data: parsed.data, body: parts.body });
  }
  return { entries, problems };
}

/**
Changes one field in a content file's frontmatter and keeps the rest of the
file, including its formatting, as it was.
*/
export async function setFrontmatterField(dir: string, id: string, key: string, value: unknown): Promise<void> {
  const path = join(CONTENT_DIR, dir, `${id}.md`);
  const parts = splitFrontmatter(await readFile(path, "utf8"));
  if (!parts) throw new Error(`content/${dir}/${id}.md has no frontmatter`);
  const doc = parseDocument(parts.yaml);
  doc.set(key, doc.createNode(value, { flow: false }));
  await writeFile(path, `---\n${doc.toString({ lineWidth: 0 }).trimEnd()}\n---\n${parts.body}`);
}
