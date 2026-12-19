import type { APIRoute } from "astro";
import { mediaMarkdown } from "@lib/mediaMarkdown";
import { loadMedia } from "@lib/site";

export const GET: APIRoute = async ({ site }) => mediaMarkdown("YouTube videos", await loadMedia("video"), site);
