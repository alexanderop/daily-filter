---
title: "Three bugs in Anthropic's verified Rattle parser"
url: "https://modulovalue.com/blog/bugs-in-a-verified-parser/"
date: 2026-12-19
sources:
  - { name: HN, detail: "458 points · 107 comments", url: "https://news.ycombinator.com/item?id=50958822" }
tags: [formal-verification, parsers, testing]
minutes: 4
brief: "Three valid inputs fail in a verified parser because the specification itself gets the grammar wrong."
why: "Builds on 'What Should a Green Test Prove?': a proof only shows the code matches its spec, not that the spec says what you meant."
myPosts:
  - title: "What Should a Green Test Prove? Vue Testing with Vitest Browser Mode"
    url: "https://alexop.dev/posts/what-should-a-green-test-prove-vitest-browser-mode"
---
A day after Rattle shipped, Modestas Valauskas found three inputs its formally verified parser wrongly rejects, each shown next to a control program a few tokens away that parses fine. An attribute before a string or char literal in a match arm, a trait named `spec` as the last bound, and a `for "x86-64-v3"` target clause after `impl Copy` all fail. The proof holds; the bugs live in the grammar specification itself, which is an executable program that differs from what its authors likely intended.
