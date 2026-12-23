import type { APIRoute } from "astro";
import { absolute } from "@lib/paths";
import { loadSite } from "@lib/site";

export const GET: APIRoute = async ({ site: origin }) => {
  const site = await loadSite();
  const base = absolute(origin, "").replace(/\/$/, "");
  const lines = [
    "# daily.filter",
    "",
    "> A personal Hacker-News-style daily edition: at most ten links a day, picked by an agent that learns one reader's taste from 0–10 scores. It also tracks what followed people and topics are doing.",
    "",
    "## Editions (newest first, Markdown)",
    "",
    ...site.editions.slice(0, 30).map(edition => `- [${edition.date}](${base}/editions/${edition.date}.md): ${edition.itemCount} items`),
    "",
    "## Knowledge library",
    "",
    `- [Library](${base}/library.md): captured links and searchable daily archive; no private browser saves`,
    "",
    "## Videos",
    "",
    `- [YouTube videos](${base}/videos.md): past picks and videos from Following, newest first`,
    "",
    "## Podcasts",
    "",
    `- [Podcasts](${base}/podcasts.md): recommended podcast episodes from all editions and Following`,
    "",
    "## Conferences",
    "",
    `- [Conferences](${base}/conferences.md): calls for papers, deadlines, talk ideas and previous talks`,
    "",
    "## Taste",
    "",
    `- [taste.md](${base}/taste.md): the agent's current selection prompt`,
    "",
    "## People",
    "",
    ...site.people.map(person => `- [${person.data.name}](${base}/people/${person.id}/): ${person.data.now || "no activity yet"}`),
    "",
    "## Topics and sources",
    "",
    ...site.topics.map(topic => `- [${topic.data.name}](${base}/topics/${topic.id}/): ${topic.data.now || "no activity yet"}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
