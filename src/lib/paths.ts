/**
The site is served under a base path on GitHub Pages (/daily-filter/).
Every internal link goes through withBase so it works there and locally.
*/
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const withBase = (path: string): string => `${BASE}${path.startsWith("/") ? path : `/${path}`}`;

/** Absolute URL for feeds and llms.txt, e.g. https://alexanderop.github.io/daily-filter/taste.md */
export const absolute = (site: URL | undefined, path: string): string =>
  `${String(site ?? "").replace(/\/$/, "")}${withBase(path)}`;
