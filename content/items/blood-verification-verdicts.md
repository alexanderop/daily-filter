---
title: "Blood: a language built around fast feedback and verification"
url: "https://github.com/anomalyco/blood"
date: "2026-12-24"
sources:
  - name: "HN"
    detail: "601 points · 311 comments"
    url: "https://news.ycombinator.com/item?id=51013015"
topics: []
tags:
  - "languages"
  - "verification"
  - "model-checking"
  - "testing"
minutes: 9
format: "article"
brief: "Anomaly's pre-alpha language combines incremental test selection, explicit service dependencies and model checking. Its verification library makes the strength of a passing check explicit."
why: "Try labeling the results of a state-machine test as exhaustive, bounded or sampled instead of reporting one undifferentiated green check. This extends the Rattle and Vue verification experiments."
myPosts:
  - title: "10 Interesting Ideas from Rattle, Anthropic's New Programming Language"
    url: "https://alexop.dev/posts/how-would-you-design-a-programming-language-for-ai-agents"
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
The project describes a native and WebAssembly language that reuses prior compiler checks and avoids rerunning tests it determines are unaffected. Functions declare dependencies such as clocks and file systems, making them replaceable in tests. The [v0.0.19 verification library](https://github.com/anomalyco/blood/blob/v0.0.19/pkg/verify/README.md) distinguishes Proved (finite search exhausted), Bounded (a search limit reached) and Sampled (random trials); those outcomes should not be mistaken for equivalent guarantees about production code. Blood is early pre-alpha with known ownership-checking limitations; the project’s performance figures are not independent measurements.
