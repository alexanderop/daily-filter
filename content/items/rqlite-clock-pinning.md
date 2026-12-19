---
title: Teaching distributed SQLite to agree on the time
url: https://philipotoole.com/teaching-distributed-sqlite-to-agree-on-what-time-it-is/
date: '2026-12-09'
sources:
- name: Philip O’Toole
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50825662
  detail: Shared 9 Dec 2026
tags:
- sqlite
- distributed-systems
- testing
minutes: 5
brief: If a column defaults to the current time, even an INSERT with no clock function in the SQL can give replicas different results.
why: You can borrow the same idea in tests by controlling the clock where the application reads it.
---
Philip O’Toole explains why rewriting SQL missed defaults and bound arguments. In rqlite 10.9 the receiving node stores the timestamp with the statement in the Raft log. Each replica supplies that time through SQLite’s filesystem interface, including during replay.
