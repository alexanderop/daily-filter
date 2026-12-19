---
title: "Goodbye Electron: Native Desktop and Web on Rune"
url: "https://opencode.ai/changelog/v2.6.0"
date: 2026-12-17
sources: [{"name": "OpenCode"}, {"name": "HN", "url": "https://news.ycombinator.com/item?id=50936753"}]
tags: ["architecture", "rust", "webassembly"]
minutes: 16
brief: "OpenCode moved its desktop and web interfaces to Rune. The web build now needs WebAssembly JS Promise Integration, while WebGPU remains optional."
why: "If you share an editor between desktop and the browser, the browser requirements are the first thing to check before trying this approach."
---
The team replaced its Electron and SolidJS clients with a shared Rust implementation. The desktop app can start without Chromium, and the web version runs a WebAssembly build. The release notes list browser requirements and features still waiting for a port, including the experimental MCP Apps plugin.
