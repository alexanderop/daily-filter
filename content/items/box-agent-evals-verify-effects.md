---
title: "Grade what an agent actually changed"
url: "https://blog.box.com/hidden-bottleneck-agent-development-quality-your-feedback-loop"
date: "2026-12-20"
sources:
  - name: "blog.box.com"
topics: []
tags:
  - "evals"
  - "testing"
  - "agents"
minutes: 8
format: "article"
brief: "Verify the side effect in the environment. A correct-looking tool call or a confident success message is not enough."
why: "Add one independent state check to a browser QA run: after an agent saves something, reload from a fresh page and verify the saved state without reading its transcript."
myPosts:
  - title: "Learning from pstack: Build Your Own Reliable Coding Agent Stack"
    url: "https://alexop.dev/posts/learning-from-pstack"
---
Box describes grading required actions without locking agents into a single sequence. For important writes, its evaluator checks both the tool parameters and the resulting state in a separate read. The team uses a strict smoke suite, harder cases for experiments, and holdouts it does not tune against, so each set answers a different engineering question.
