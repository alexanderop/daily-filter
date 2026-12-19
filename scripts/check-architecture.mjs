import { readFile, readdir } from "node:fs/promises";
import { dirname, posix, relative } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/**
Import boundaries:
- a feature imports only itself and shared code (components, lib, utils, styles)
- shared code never imports features, layouts or pages
- the agent imports only lib and utils, never UI
*/

function scripts(file, source) {
  if (!/\.(astro|vue)$/.test(file)) return [source];
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const blocks = [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  return [frontmatter?.[1] ?? "", ...blocks.map(match => match[1])];
}

function resolveTarget(file, specifier) {
  if (specifier.startsWith(".")) return posix.join(dirname(file), specifier);
  const alias = specifier.match(/^@(components|features|layouts|lib|styles|utils)\/(.*)$/);
  return alias ? `src/${alias[1]}/${alias[2]}` : null;
}

export function allowed(from, target) {
  if (!target) return true;
  const [fromRoot, fromArea, fromFeature] = from.split("/");
  const [targetRoot, targetArea, targetFeature] = target.split("/");
  if (fromRoot === "agent") return targetRoot !== "src" || ["lib", "utils"].includes(targetArea);
  if (targetRoot !== "src") return true;
  if (["pages", "layouts"].includes(targetArea)) return fromArea === "pages";
  if (targetArea !== "features") return true;
  return fromArea === "pages" || (fromArea === "features" && fromFeature === targetFeature);
}

export function forbiddenImports(file, source) {
  const violations = [];
  for (const script of scripts(file, source)) {
    for (const { fileName } of ts.preProcessFile(script, true, true).importedFiles) {
      const target = resolveTarget(file, fileName.split("?", 1)[0]);
      if (!allowed(file, target)) violations.push(`${file} imports ${fileName}`);
    }
  }
  return violations;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const violations = [];
  for (const dir of ["src/components", "src/features", "src/lib", "src/utils", "agent"]) {
    for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !/\.(?:[cm]?[jt]sx?|astro|vue)$/.test(entry.name)) continue;
      const file = relative(".", posix.join(entry.parentPath, entry.name));
      violations.push(...forbiddenImports(file, await readFile(file, "utf8")));
    }
  }
  if (violations.length) {
    console.error(`Import boundaries violated:\n${violations.join("\n")}`);
    process.exit(1);
  }
  console.log("Import boundaries passed.");
}
