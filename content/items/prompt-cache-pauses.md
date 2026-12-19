---
title: What an eight-minute break costs a coding agent
url: https://www.requesty.ai/blog/claude-5-minute-prompt-cache
date: '2026-12-01'
sources:
- name: Requesty
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50717029
  detail: Shared 1 Dec 2026
tags:
- ai-agents
- caching
- costs
minutes: 14
brief: Requesty estimates that rebuilding expired prompt caches accounted for 23.1% of the Claude bill in its sample of coding sessions.
why: Your compaction walkthrough covers what the agent remembers. This shows how much you might pay to read that context again.
myPosts:
- title: How VS Code Copilot Chat Compacts Your Conversation
  url: https://alexop.dev/posts/how-vscode-copilot-chat-conversation-compaction-works
---
Requesty compared 30 days of billing counters across five coding tools. Most of the difference between Claude and GPT came from pauses of five to 30 minutes. Look for a spike in cache writes on the first turn after a break when you inspect your own sessions.
