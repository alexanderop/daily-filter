---
title: "Pinback: keep pinned decisions from getting lost during Claude Code compaction"
url: "https://github.com/VW602/pinback"
date: 2026-12-19
sources:
  - { name: HN, detail: "3 points · 0 comments", url: "https://news.ycombinator.com/item?id=50960221" }
topics: [claude-code]
tags: [hooks, compaction, context-engineering]
minutes: 5
brief: "Three local hooks restore your pinned decisions after Claude Code compacts a session and flag anything it dropped."
why: "Coding agents in practice: hooks and compaction, solved with three small local hooks instead of a memory service."
---
Pinback stores rules you pin explicitly in `.pinback/decisions.md`. A PreCompact hook records which pins are active, a SessionStart hook with the `compact` matcher re-injects them verbatim, and a PostCompact hook checks the compact summary and writes a receipt marking each pin preserved, partial or dropped. It makes no network or LLM calls, caps pins at 8,500 characters because Claude Code limits SessionStart output to 10,000, and is one commit old.
