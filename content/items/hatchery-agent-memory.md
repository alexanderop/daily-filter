---
title: The bitter lesson for agent memory
url: https://hatchery.build/blog/the-bitter-lesson-for-agent-memory
date: '2026-12-06'
sources:
- name: Hatchery
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50779419
  detail: Shared 6 Dec 2026
tags:
- ai-agents
- memory
- evals
minutes: 16
brief: One task depended on a renamed database field. The model found the migration by searching the raw event log.
why: Your four types of agent memory suggest a useful comparison here. What gets lost when you summarize a session before you know the next question?
myPosts:
- title: The Four Types of Memory for AI Agents (and How Claude Code Implements Each)
  url: https://alexop.dev/posts/four-types-memory-coding-agents-claude-code
---
Hatchery separates recording experience, consolidating it and retrieving it for a new task. Its examples compare precomputed memories with spending more time searching at the moment a question arrives. The database migration is a good test case for your own session search.
