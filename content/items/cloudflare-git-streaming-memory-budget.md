---
title: "What Cloudflare learned from scaling Git to 40 million repos"
url: "https://blog.cloudflare.com/scaling-artifacts-to-40-million-repos/"
date: "2026-12-21"
sources:
  - name: "blog.cloudflare.com"
topics:
  - "javascript-weekly"
tags:
  - "typescript"
  - "architecture"
  - "sqlite"
minutes: 10
format: "article"
brief: "Cloudflare kept its Git engine within a 128 MB limit by streaming from end to end, then moved from Zig/Wasm to TypeScript."
why: "When comparing runtimes, trace where data is buffered and test the largest input before assuming the language is the bottleneck."
myPosts: []
---
Cloudflare streams incoming packfile data into SQLite in small batches rather than buffering the whole push. Incoming rows stay hidden until the push is complete. The case study shows why bounding memory by the unit of work mattered more here than choosing a language with manual memory management.
