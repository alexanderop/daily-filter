---
title: What a diagram of an LSM tree leaves out
url: https://www.scattered-thoughts.net/writing/a-better-description-of-lsm-trees/
date: '2026-12-07'
sources:
- name: Scattered Thoughts
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50799357
  detail: Shared 7 Dec 2026
tags:
- databases
- algorithms
- visualization
minutes: 6
brief: Start with 64 keys, delete all but four, then keep updating those four. One merge policy can leave the oldest array untouched forever.
why: The animated counterexamples are a good pattern for teaching state changes in a technical article.
---
The post compares several ways of explaining the same insert-only data structure. The policies diverge once records can be removed or retained for older versions. Watch how long deleted data survives as the size of the active set changes.
