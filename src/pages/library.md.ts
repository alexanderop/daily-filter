import type { APIRoute } from "astro";
import { loadKnowledge } from "@lib/site";
import { absolute } from "@lib/paths";

export const GET: APIRoute = async ({ site }) => {
  const entries = await loadKnowledge();
  const lines = ["# Knowledge library", "", "Public collected links and past daily picks. Browser-local saves are private.", ""];
  for (const entry of entries) {
    lines.push(`## [${entry.title}](${entry.url})`, "",
      [entry.captureId ? "Collected" : "Daily", entry.date, entry.source, entry.author, entry.format, entry.minutes && `${entry.minutes} min`].filter(Boolean).join(" · "),
      "", entry.brief, "", entry.summary,
      ...(entry.tags.length ? ["", `Tags: ${entry.tags.join(", ")}`] : []),
      ...(entry.edition ? ["", `[Original Daily](${absolute(site, `/editions/${entry.edition.date}/#${entry.edition.item}`)})`] : []), "");
  }
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
