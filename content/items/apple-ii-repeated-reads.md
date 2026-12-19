---
title: Recovering an Apple II floppy by comparing reads
url: https://norsewanderer.com/blog/BlogDSK7.html
date: '2026-12-05'
sources:
- name: Michael Heilemann
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50778436
  detail: Shared 5 Dec 2026
tags:
- hardware
- data-recovery
minutes: 10
brief: A failed sector read can look like 256 perfectly ordinary zero bytes. What happens when you read the same disk five times?
why: This is a very literal example of why a passing result can hide missing evidence.
---
Michael Heilemann filters likely filler patterns from each sector before voting on bytes where the remaining copies disagree. His report also marks disputed positions so the next attempt can focus on the damaged parts of the disk.
