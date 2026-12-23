---
title: "Senior SWE-bench: Evaluating Coding Agents as Senior Software Engineers"
url: "https://arxiv.org/abs/2612.35119"
date: "2026-12-23"
sources:
  - name: "arxiv.org"
topics: []
tags:
  - "evals"
  - "coding agents"
  - "software quality"
minutes: 3
format: "article"
brief: "On 100 less-specified engineering tasks, the best reported avg@3 behavioral score was 60.7%; the best combined correctness-and-taste score was 34.6%."
why: "Separate user-visible behavior from maintainability in coding-agent evals rather than letting one passing test define success."
myPosts:
  - title: "Learning from pstack: Build Your Own Reliable Coding Agent Stack"
    url: "https://alexop.dev/posts/learning-from-pstack"
---
Based on the December 21 paper abstract, the benchmark uses solution-adapted executable checks and a separate judge of code quality, with 50 public and 50 held-out tasks. The highest correctness and combined scores across 46 configurations differ substantially. They are benchmark maxima, not necessarily the same configuration, and the quality judge is not a formal proof.
