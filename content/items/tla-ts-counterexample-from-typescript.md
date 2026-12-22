---
title: "TLA-ts: Model Checking a TypeScript State Machine"
url: "https://github.com/aidenybai/tla-ts"
date: "2026-12-22"
sources:
  - name: "github.com"
topics: []
tags:
  - "typescript"
  - "formal verification"
  - "state machines"
minutes: 7
format: "article"
brief: "Start with a tiny TypeScript state machine, export a claim that should always hold, and read the generated TLA+ trace when it fails."
why: "Try modeling one UI transition such as save then undo and inspect the counterexample before relying on the tool for a larger model."
myPosts:
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
Aiden Bai's README shows a counter whose exported count-under-three check is violated after three increments. The tool translates the example to TLA+ so you can also read what it actually checks. This is a result about the translated model, not blanket verification of an arbitrary TypeScript app.
