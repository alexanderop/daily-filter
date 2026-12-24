---
title: "Pi Roam: a shared, extensible operating environment for agents"
url: "https://earendil.com/posts/pi-roam/"
date: "2026-12-24"
sources:
  - name: "earendil.com"
topics: []
tags:
  - "agents"
  - "harness"
  - "durability"
  - "architecture"
  - "software-factory"
minutes: 6
format: "article"
brief: "A self-hosted public alpha combines durable agent sessions with shared typed objects and browser-based plugin UIs, so people and agents can work from one live state."
why: "Compare Roam’s shared plugin state with the private preview and independently verified proposal in the malleable-frontend Shop Studio experiment; keep approval bound to the exact revision."
myPosts:
  - title: "The future of frontend will be malleable software"
    url: "https://alexop.dev/posts/the-future-of-frontends"
---
Earendil released Pi Roam on December 21. Unlike a terminal-only coding agent, it builds the user experience from plugins, with Pi Durable for session resilience and Chord for shared state. The [architecture docs](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/README.md) explain the project and session boundaries. The alpha has no built-in shell sandbox: application roles are not a substitute for OS-level isolation, and the announcement should not be read as a claim of enterprise readiness.
