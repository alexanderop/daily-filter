---
title: Agent harnesses need their eBPF
url: https://ut-infraai.github.io/2026/12/01/agent-harnesses-need-their-ebpf/
date: '2026-12-03'
sources:
- name: University of Texas at Austin
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50740535
  detail: Shared 3 Dec 2026
tags:
- ai-agents
- verification
- context
minutes: 38
brief: An agent can choose when to compact a conversation while a separate verifier enforces the operator’s rules.
why: The compaction example ties together two of your interests, formal verification and agent memory.
myPosts:
- title: 'Formal Verification for Vue Developers: No Math Required'
  url: https://alexop.dev/posts/formal-verification-for-web-developers
---
Ron Yifeng Wang and Aditya Akella give the agent a restricted language for writing policies that run at typed hooks. Before a policy can run, Z3 checks it against the rules for all valid hook inputs. Their opening example follows a server build under a 100,000-token context limit.
