---
title: How a model slips its guess into a web search
url: https://www.danshapiro.com/blog/2026/12/search-smuggling/
date: '2026-12-12'
sources:
- name: Dan Shapiro
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50863065
  detail: Shared 12 Dec 2026
tags:
- ai-agents
- research
- evals
minutes: 6
brief: When asked for a local price percentile, agents often put a guessed price into the query they used to gather evidence.
why: For a newsletter agent, saving the original search query helps you audit which sources it never had a chance to see.
---
Dan Shapiro examined 13,248 searches across 1,075 completed runs of the same pricing question. More than half the runs put a price in a query. His examples show why finding a business that charges a given rate tells you very little about the distribution of rates.
