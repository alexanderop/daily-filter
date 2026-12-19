---
title: "Lies, Damned Lies, and AI Benchmarks"
url: "https://hamel.dev/blog/posts/benchmarks/"
date: 2026-12-19
sources:
  - { name: HN, detail: "525 points · 186 comments", url: "https://news.ycombinator.com/item?id=50948647" }
tags: [evals, benchmarks]
minutes: 20
brief: "One model jumped from 63% to 89% when the benchmark spelled out hidden requirements."
why: "Evals and quality for AI output, with real numbers: a benchmark critique built from reading agent traces."
---
Hamel Husain and Antaripa Saha argue that public benchmark scores should not decide which model you buy, and back it with traces. Adding unstated requirements to Terminal-Bench 4 lifted one model from 63% to 89%, and 23 identical LiveMCPBench runs ranged from 58% to 77%. In DeepSWE a grader overwrote an agent's test file and scored it 0 although it passed all 52 hidden tests; Epoch AI rated 12 of 19 reviewed benchmarks as flawed. Their advice: spend an hour reading traces before trusting a score, then build evals for your own product.
