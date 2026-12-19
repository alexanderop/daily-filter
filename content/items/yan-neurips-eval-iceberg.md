---
title: Eugene Yan on what a single eval score hides
url: https://eugeneyan.com/speaking/neurips-2026
date: '2026-12-12'
sources:
- name: Eugene Yan
  detail: 12 Dec 2026
person: eugene-yan
tags:
- evals
- testing
- ai-agents
minutes: 17
brief: An eval expects three ready items and four pending. If the answer swaps those counts, checking that both numbers appear still passes it.
why: Try this mutation against the grader in your own eval harness before trusting its pass rate.
myPosts:
- title: Build Your Own Eval Harness from Scratch with Bun and claude -p
  url: https://alexop.dev/posts/build-your-own-eval-harness-bun-claude-p
---
In the written version of his NeurIPS workshop keynote, Yan contrasts graders that accept a bad answer with tasks that reject a valid solution. He walks through examples of ambiguous requirements, broken setup files and checks that fail to connect each value to its meaning.
