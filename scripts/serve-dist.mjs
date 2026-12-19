#!/usr/bin/env node
// Static server for the built site in dist/.
//
// Why this exists: `astro preview` does not work in this repo. The Netlify
// adapter ships no preview server, so `pnpm preview` exits with
// "Preview server process exited before becoming ready". This script serves
// dist/ the way Netlify does for the things QA actually checks:
//   - /foo/        -> dist/foo/index.html
//   - /foo         -> 301 redirect to /foo/
//   - unknown path -> dist/404.html with a real 404 status
//
// Usage: node serve-dist.mjs [--dir dist] [--port 4399] [--host 127.0.0.1]

import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";

const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : fallback;
};

const root = normalize(arg("dir", "dist"));
const port = Number(arg("port", "4399"));
const host = arg("host", "127.0.0.1");
// GitHub Pages project sites live under /<repo>/; serve dist/ there too.
const base = arg("base", "").replace(/\/$/, "");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pf_fragment": "application/octet-stream",
  ".pf_index": "application/octet-stream",
  ".pf_meta": "application/octet-stream",
  ".wasm": "application/wasm",
};

async function statOrNull(p) {
  try {
    return await stat(p);
  } catch {
    return null;
  }
}

function send(res, status, file, extra = {}) {
  res.writeHead(status, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    "cache-control": "no-store",
    ...extra,
  });
  createReadStream(file).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${host}:${port}`);
  let pathname = decodeURIComponent(url.pathname);
  if (base && pathname !== base && !pathname.startsWith(`${base}/`)) {
    res.writeHead(404, { "content-type": "text/plain" }).end("Outside the base path");
    return;
  }
  pathname = pathname.slice(base.length) || "/";

  // Preview local Image CDN sources without emulating Netlify's transforms.
  if (pathname === "/.netlify/images") {
    const source = url.searchParams.get("url") ?? "";
    if (!/^\/?_astro\/[\w.-]+\.(png|jpe?g|gif|webp|avif|svg)$/i.test(source)) {
      res.writeHead(403).end("Only local built images are supported");
      return;
    }
    pathname = `/${source.replace(/^\//, "")}`;
  }

  // Block traversal outside root.
  const candidate = normalize(join(root, pathname));
  if (!candidate.startsWith(root)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  if (pathname.endsWith("/")) {
    const index = join(candidate, "index.html");
    if (await statOrNull(index)) return send(res, 200, index);
  } else {
    const file = await statOrNull(candidate);
    if (file?.isFile()) return send(res, 200, candidate);
    if (file?.isDirectory()) {
      res.writeHead(301, { location: `${base}${pathname}/${url.search}` }).end();
      return;
    }
    // Astro also emits /foo.html for some routes.
    const html = `${candidate}.html`;
    if (await statOrNull(html)) return send(res, 200, html);
  }

  const notFound = join(root, "404.html");
  if (await statOrNull(notFound)) return send(res, 404, notFound);
  res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
});

server.listen(port, host, () => {
  console.log(`verify-blog: serving ${root} on http://${host}:${server.address().port}`);
});
