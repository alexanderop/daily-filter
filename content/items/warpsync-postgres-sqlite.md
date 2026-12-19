---
title: "WarpSync"
url: "https://github.com/eddiew/warpsync"
date: 2026-12-18
sources: [{"name": "WarpSync"}, {"name": "HN", "url": "https://news.ycombinator.com/item?id=50945610"}]
topics: ["local-first"]
tags: ["local-first", "sqlite", "postgres", "testing"]
minutes: 5
brief: "WarpSync uses Postgres triggers to capture changes and ordinary SQLite tables so local queries can still use indexes and full-text search."
why: "The deterministic simulator is a concrete example of testing a sync engine against a real database."
myPosts: [{"title": "What Should a Green Test Prove? Vue Testing with Vitest Browser Mode", "url": "https://alexop.dev/posts/what-should-a-green-test-prove-vitest-browser-mode"}]
---
The README walks through a change from a Postgres outbox to a client subscribed to part of a workspace. The client can write optimistically while offline. For testing, the project combines a simulator running real SQLite with concurrent database tests on Postgres.
