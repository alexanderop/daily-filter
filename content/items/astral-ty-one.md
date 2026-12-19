---
title: Astral ships ty 1.0, a Python type checker in Rust
url: https://astral.sh/blog/ty-1.0
date: '2026-12-01'
sources:
- name: Astral
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50717444
  detail: Shared 1 Dec 2026
tags:
- performance
- tooling
- python
minutes: 12
brief: Astral reports a median 24× speedup and 73% less peak memory after OpenAI moved its Python type checks to ty.
why: Those two numbers give you a better comparison for your TypeScript 7 migration than a single cold run.
myPosts:
- title: Goodbye vue-tsc? Moving a Vue Project to TypeScript 7.1 Content Mappers
  url: https://alexop.dev/posts/goodbye-vue-tsc-typescript-7-content-mappers
---
The release post describes moving a production codebase with millions of lines of Python to a new checker. It distinguishes full checks from interactive feedback in an editor, where the amount of work repeated after one edit matters.
