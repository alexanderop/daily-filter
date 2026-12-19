import { youtubeId } from "./videos";

const tracking = /^(utm_.*|ref|ref_src|source|fbclid|gclid|mc_cid|mc_eid|si)$/i;

/** Compare links without changing the address a reader actually opens. */
export function normalizeUrl(link: string): string {
  const url = URL.parse(link.trim());
  if (!url) return link.trim();
  const video = youtubeId(url.href);
  if (video) return `https://www.youtube.com/watch?v=${video}`;
  url.hash = "";
  url.hostname = url.hostname.replace(/^www\./, "");
  url.pathname = url.pathname.replace(/\/+$/, "");
  for (const name of new Set(url.searchParams.keys())) {
    if (tracking.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  return url.href;
}
