---
title: What does a successful write mean in SlateDB?
url: https://github.com/slatedb/slatedb
date: '2026-12-06'
sources:
- name: SlateDB README
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50788156
  detail: Shared 6 Dec 2026
topics:
- local-first
tags:
- databases
- rust
- storage
minutes: 3
brief: An in-memory write returns a handle. A caller can use it to wait until that specific write is durable.
why: This distinction matters whenever an app tells a reader that a change is saved before sync has finished.
myPosts:
- title: Building a Real-Time Todo App with Jazz and Vue 3
  url: https://alexop.dev/posts/building-real-time-todo-app-jazz-vue
---
The SlateDB README follows data from the in-memory write-ahead log and table to object storage. It contrasts waiting on one write with flushing everything pending and explains which caches reduce remote reads.
