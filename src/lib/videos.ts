export function youtubeId(link: string) {
  const { hostname, pathname, searchParams, protocol } = new URL(link);
  if (!["https:", "http:"].includes(protocol)) return;
  const host = hostname.replace(/^www\./, "");
  let id;
  if (host === "youtu.be") id = pathname.slice(1).split("/")[0];
  if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) {
    id = pathname === "/watch" ? searchParams.get("v") : pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  }
  if (id && /^[\w-]{11}$/.test(id)) return id;
}

export const thumbnailKey = (id: string) => "youtube-" + id;
