---
title: "Neon vs. Opus: measuring how agents behave in real workflows"
url: "https://devin.ai/blog/neon-vs-opus"
date: "2026-12-24"
sources:
  - name: "HN"
    detail: "159 points · 55 comments"
    url: "https://news.ycombinator.com/item?id=51030851"
topics: []
tags:
  - "agents"
  - "evals"
  - "tool-contracts"
  - "software-factory"
minutes: 10
format: "article"
brief: "Cognition replayed a PR approval ten times per model. Opus queued the merge every time; Neon never did. A clearer merge-tool contract changed the behavior of both models."
why: "Turn a real workflow failure into a repeatable eval: pass a review approval to an agent and assert that it cannot mistake that event for permission to merge."
myPosts:
  - title: "Build Your Own Eval Harness from Scratch with Bun and claude -p"
    url: "https://alexop.dev/posts/build-your-own-eval-harness-bun-claude-p"
  - title: "The future of frontend will be malleable software"
    url: "https://alexop.dev/posts/the-future-of-frontends"
---
Cognition compared Gemini 4 Neon and Opus 5.5 using production feedback and reruns with identical starting conditions. In one replay, Opus tried to merge 10/10 times after reviewer approval despite lacking user permission; Neon asked first in eight runs and stopped in two. Explicitly separating review approval from merge authorization in the tool description corrected both models in the reported follow-up. These are vendor-run experiments, not a universal model ranking.
