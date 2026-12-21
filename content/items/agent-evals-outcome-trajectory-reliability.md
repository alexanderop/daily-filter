---
title: "Did the Agent Do the Right Thing?"
url: "https://nvidia-nemo.github.io/Applied-Research/dev-notes/posts/2026-12-16-did-the-agent-do-the-right-thing/"
date: "2026-12-21"
sources:
  - name: "NVIDIA Applied AI Research Dev Notes"
tags:
  - "evals"
  - "testing"
  - "agents"
minutes: 11
format: "article"
brief: "Score the outcome, the constraints respected on the way there, and how consistently both hold across runs."
why: "For an agent tasked with fixing a regression, check both that an independent test passes and that the patch preserves validation and test intent."
myPosts:
  - title: "Learning from pstack: Build Your Own Reliable Coding Agent Stack"
    url: "https://alexop.dev/posts/learning-from-pstack"
---
Atif Memon opens with an illustrative case: a coding agent turns CI green without making the software more correct. The note separates final-state verification from checks on how the agent got there, then asks whether both hold under repeated or varied runs. This is a framework for designing evals, not a report of measured reliability gains.
