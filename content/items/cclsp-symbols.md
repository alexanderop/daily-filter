---
title: "cclsp: a language server adapter for coding agents"
url: "https://github.com/ktnyt/cclsp"
date: 2026-12-18
sources: [{"name": "cclsp"}, {"name": "HN", "url": "https://news.ycombinator.com/item?id=50949918"}]
topics: ["claude-code"]
tags: ["claude-code", "typescript", "tooling"]
minutes: 12
brief: "An agent can ask for a function by name even when it gets the line and column wrong. The adapter resolves the symbol before querying the language server."
why: "This is a small example of fixing a recurring agent mistake in the tool layer of your coding stack."
myPosts: [{"title": "Learning from pstack: Build Your Own Reliable Coding Agent Stack", "url": "https://alexop.dev/posts/learning-from-pstack"}]
---
The README describes an MCP server that connects coding assistants to language servers independently of an editor. It accepts a symbol name and kind for operations such as finding definitions and references. When given an imprecise position it can try several interpretations.
