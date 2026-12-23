---
title: "Bun 1.5: Ahead-of-time compilation"
url: "https://bun.com/blog/bun-v1.5#bun-compile"
date: "2026-12-23"
sources:
  - name: "bun.com"
topics:
  - "javascript-weekly"
tags:
  - "bun"
  - "typescript"
  - "performance"
minutes: 8
format: "article"
brief: "Bun reports a 22 ms Express cold start versus 78 ms with its JIT; after warming up, the JIT can be faster. The AOT section includes reproducible compiler benchmarks."
why: "Before rewriting a TypeScript CLI in another language, measure startup, memory and steady-state speed separately on your workload."
myPosts:
  - title: "Goodbye vue-tsc? Moving a Vue Project to TypeScript 7.1 Content Mappers"
    url: "https://alexop.dev/posts/goodbye-vue-tsc-typescript-7-content-mappers"
---
Bun's release post reports Linux x64 medians, including 31 server starts and seven load tests. In the example type-checking Effect, compiled TypeScript 6 took 5.2 s, compared with 17.9 s on Bun's JIT and 1.7 s for multithreaded TypeScript 7.1. These are vendor benchmarks, not a promise of universal performance. Read the AOT section rather than the entire release.
