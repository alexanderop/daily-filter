---
title: Rust needs to decentralize
url: https://jyn.dev/rust-needs-to-decentralize/
date: '2026-12-13'
sources:
- name: jyn
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50877748
  detail: Shared 13 Dec 2026
tags:
- rust
- architecture
- tooling
minutes: 11
brief: What would it take to build experimental compiler tools independently while keeping one interoperable language?
why: Compare the case for smaller compiler libraries with the boundaries you draw between features in a Vue project.
myPosts:
- title: 'Hexagonal Architecture in Vue: Where to Put Your Code and Why'
  url: https://alexop.dev/posts/hexagonal-architecture-vue
---
The essay argues for letting people try new compiler drivers outside the main Rust repository. It walks through the obstacles to exposing compiler internals, including custom lints, caching and the amount of information external tools need.
