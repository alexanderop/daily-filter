---
title: "Rattle: a Rust-like language for end-to-end verified programs"
url: "https://github.com/anthropics/rattle"
date: 2026-12-19
sources:
  - { name: HN, detail: "647 points · 381 comments", url: "https://news.ycombinator.com/item?id=50953345" }
tags: [formal-verification, rust, compilers]
minutes: 8
brief: "Rattle checks proofs down to the compiled binary, but the team still has to trust the front end of the compiler."
why: "Updates his post 'Formal Verification for Vue Developers: No Math Required': Anthropic bets that proofs, not review, have to scale with agent-written code."
myPosts:
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
Anthropic released Rattle as a research preview: a Rust-like, dependently typed language whose functions carry `requires` and `ensures` contracts, proved in its own proof assistant AnTT and compiled through a verified backend down to x86-64 Linux binaries. The README is frank about the gaps: the surface-to-MIR frontend is trusted, the x86 model is tested rather than proved, and the project is unaudited and not accepting contributions. Early demos include a verified zlib decompressor about 1.5x faster than libdeflate and over 230,000 Mathlib theorems translated into AnTT.
