---
title: "The self-hosted Agent Proxy for Claude Code is now available in beta"
url: "https://claude.com/changelog/proxy-for-self-hosted-claude-code"
date: 2026-12-18
sources: [{"name": "Claude Code"}]
topics: ["claude-code"]
tags: ["claude-code", "agents", "infrastructure"]
minutes: 2
brief: "The proxy can attach credentials to approved requests, but request details may still reach Anthropic and runners need separate network restrictions."
why: "If you put an unattended agent on a self-hosted runner, these are two boundaries to check before connecting internal services."
myPosts: [{"title": "How to do AFK Coding", "url": "https://alexop.dev/posts/how-to-do-afk-coding"}]
---
Anthropic describes a Linux proxy for eligible Team and Enterprise organizations. It checks requests with Anthropic and supplies credentials to permitted services. The announcement warns that request details can include cookies or API keys, and explains why operators still need to limit outbound connections.
