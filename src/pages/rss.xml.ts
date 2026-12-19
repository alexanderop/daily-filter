import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { withBase } from "@lib/paths";
import { formatDay, loadSite } from "@lib/site";

export const GET: APIRoute = async ({ site: origin }) => {
  const site = await loadSite();
  return rss({
    title: "daily.filter",
    description: "Ten links a day, picked by an agent that learns my taste.",
    site: origin ?? "https://alexanderop.github.io",
    items: site.editions.slice(0, 30).map(edition => ({
      title: formatDay(edition.date),
      link: withBase(`/editions/${edition.date}/`),
      pubDate: new Date(`${edition.date}T06:00:00Z`),
      description: edition.sections
        .flatMap(section => section.items.map(item => item.data.title))
        .join(" · "),
    })),
  });
};
