import type { APIRoute, GetStaticPaths } from "astro";
import { editionMarkdown } from "@lib/markdown";
import { absolute } from "@lib/paths";
import { loadSite } from "@lib/site";

export const getStaticPaths = (async () => {
  const site = await loadSite();
  return site.editions.map(edition => ({ params: { date: edition.date } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site: origin }) => {
  const site = await loadSite();
  const edition = site.editions.find(entry => entry.date === params.date);
  if (!edition) return new Response("Not found", { status: 404 });
  return new Response(editionMarkdown(edition, site, absolute(origin, "").replace(/\/$/, "")), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
