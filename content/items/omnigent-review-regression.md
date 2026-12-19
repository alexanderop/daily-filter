---
title: "Agentic Code Review with Omnigent"
url: "https://www.youtube.com/watch?v=TqWEJhxcWzk"
date: "2026-12-13"
sources:
  - name: "AI Engineer"
    detail: "2026-12-13"
topics:
  - "ai-engineer"
format: "talk"
speaker: "Elise Gonzales & Bradford Chang"
show: "AI Engineer"
tags:
  - "ai-agents"
  - "code-review"
  - "testing"
  - "github-actions"
minutes: 62
brief: "At 48:50 a pull request comment triggers a repair. At 53:39 the presenters inspect both the fix and its regression test."
why: "Your Cloudflare review workflow already produces findings. This gives you a concrete way to evaluate what should happen after one is accepted."
myPosts:
  - title: "I Rebuilt Cloudflare's AI Code Review in a 250-Line Workflow"
    url: "https://alexop.dev/posts/ultracode-review-workflow-cloudflare"
  - title: "What Should a Green Test Prove? Vue Testing with Vitest Browser Mode"
    url: "https://alexop.dev/posts/what-should-a-green-test-prove-vitest-browser-mode"
---
The workshop chapters follow one pull request through a change in review criteria and a second run with another model. The final demonstration limits what the repairing agent can do, then checks the result against the policy.
