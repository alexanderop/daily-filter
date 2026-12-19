---
title: "Build Your Own Agent Harness with eve and Vercel"
url: "https://www.youtube.com/watch?v=8ySD9XA19_Y"
date: "2026-12-08"
sources:
  - name: "AI Engineer"
    detail: "2026-12-08"
topics:
  - "ai-engineer"
format: "talk"
speaker: "Owen Kephart"
show: "AI Engineer"
tags:
  - "ai-agents"
  - "eve"
  - "vercel"
  - "evals"
minutes: 60
brief: "At 46:34 a search outage interrupts the Slack bot demo. It’s a useful test of what the person waiting in Slack actually sees."
why: "Your agent stack needs a repeatable way to test tool failures without sending real messages."
myPosts:
  - title: "Learning from pstack: Build Your Own Reliable Coding Agent Stack"
    url: "https://alexop.dev/posts/learning-from-pstack"
  - title: "Build Your Own Eval Harness from Scratch with Bun and claude -p"
    url: "https://alexop.dev/posts/build-your-own-eval-harness-bun-claude-p"
---
The workshop chapters start with whose permissions a bot should use and where its code runs. Kephart adds an approval step at 38:02, then tests locally with a simulated Slack conversation at 41:24. Jump to 53:32 for handling errors before they reach the user.
