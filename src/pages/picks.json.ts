import type { APIRoute } from "astro";
import { loadSite } from "@lib/site";
import type { PickSummary } from "@lib/briefing";

export const GET: APIRoute = async () => {
  const site = await loadSite();
  const picks: PickSummary[] = site.editions.flatMap(edition =>
    edition.sections.flatMap(section => section.items).map(({ id, data }, index) => ({
      id, date: edition.date, title: data.title, brief: data.brief, url: data.url,
      minutes: data.minutes, format: data.format, rank: index + 1,
    }))
  );
  return Response.json(picks);
};
