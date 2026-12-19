import { absolute } from "./paths";
import { mediaPath, type MediaEntry } from "./media";

export function mediaMarkdown(title: string, entries: MediaEntry[], site: URL | undefined) {
  const lines = [`# ${title}`, ""];
  for (const entry of entries) {
    const details = [entry.source, entry.speaker, entry.minutes && `${entry.minutes} min`].filter(Boolean);
    lines.push(
      `## [${entry.title}](${entry.url})`, "",
      [`[${entry.date}](${absolute(site, mediaPath(entry))})`, ...details].join(" · "),
      ...(entry.brief ? ["", entry.brief] : []), "",
    );
  }
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
