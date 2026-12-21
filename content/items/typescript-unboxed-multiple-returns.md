---
title: "Multiple Return Values, Without Boxing"
url: "https://jnkr.tech/blog/unboxed-multiple-returns"
date: "2026-12-21"
sources:
  - name: "jnkr.tech"
topics:
  - "javascript-weekly"
tags:
  - "typescript"
  - "performance"
minutes: 7
format: "article"
brief: "Reusable callbacks avoid allocating a wrapper object at every step of a TypeScript unfold loop."
why: "Useful if a measured TypeScript hot loop is allocation-heavy; keep the simpler return type everywhere else."
myPosts: []
---
Joseph Junker uses two reusable continuations to communicate either a value and a new seed or a stop signal. In the linked Node benchmark, the boxed version was 1.29 times slower. This is a result for one workload, not a reason to rewrite ordinary function returns.
