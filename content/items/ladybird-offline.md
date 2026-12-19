---
title: "Ladybird 2026.51.0 alpha"
url: "https://github.com/LadybirdBrowser/ladybird/releases/tag/2026.51.0"
date: 2026-12-16
sources: [{"name": "Ladybird"}, {"name": "HN", "url": "https://news.ycombinator.com/item?id=50922999"}]
topics: ["local-first"]
tags: ["browsers", "offline", "testing"]
minutes: 5
brief: "Ladybird now keeps service worker registrations and caches between sessions, so you can test a cold browser restart offline."
why: "This gives you a different browser engine to try the offline path of a local-first app."
---
The alpha enables service workers by default for websites. It also lets you load extensions from ZIP or XPI files and shows what sites each one can access. One distinction matters for testing. Manifest V3 extensions that rely entirely on a background service worker still won’t run.
