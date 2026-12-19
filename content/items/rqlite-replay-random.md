---
title: Loading the dice in SQLite
url: https://philipotoole.com/loading-the-dice-in-sqlite/
date: '2026-12-11'
sources:
- name: Philip O’Toole
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50853562
  detail: Shared 11 Dec 2026
tags:
- sqlite
- distributed-systems
- testing
minutes: 5
brief: Two replicas can pick different rows for a write using ORDER BY RANDOM(). rqlite records one seed for the request.
why: Compare this with Wednesday’s clock article to see why replaying time and replaying randomness need different hooks.
---
Philip O’Toole explains why the SQLite filesystem interface that worked for the clock cannot control every random draw. Version 10.10 replaces the random functions on the write connection and replicates a seed with the SQL. Each node gets the same sequence when it makes the same calls.
