---
title: A browser you can run in a browser
url: https://tinybrowser.ericc.ch/
date: '2026-12-05'
sources:
- name: tinybrowser.ericc.ch
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50769304
  detail: Shared 5 Dec 2026
tags:
- wasm
- testing
- browser
minutes: 4
brief: The tinybrowser playground exposes a DOM tree, a console and separate storage profiles inside a web page.
why: It’s a way to teach a browser API in an interactive post and see which parts of the platform an embedded engine still lacks.
---
The project compiles to WebAssembly and uses QuickJS-ng without a JIT. Its own compatibility page lists gaps in Web Platform Tests. The playground and implementation notes are the interesting parts for anyone building an embedded demo.
