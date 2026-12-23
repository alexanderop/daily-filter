---
title: "My challenge to everyone making TLA+ model checkers"
url: "https://buttondown.com/hillelwayne/archive/my-challenge-to-everyone-making-tla-model-checkers/"
date: "2026-12-23"
sources:
  - name: "HN"
    detail: "108 points · 12 comments"
    url: "https://news.ycombinator.com/item?id=51012902"
topics: []
tags:
  - "formal verification"
  - "tla+"
  - "testing"
minutes: 8
format: "article"
brief: "Hillel Wayne challenges 22 TLA+ checker projects: faster agreement with TLC is useful, but cannot teach a checker to handle properties TLC itself cannot check."
why: "When evaluating a checker for your formal-verification examples, compare supported properties and known counterexamples, not just speed on small specs."
myPosts:
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
Wayne describes a wave of new checkers that compare their results with TLC. He highlights gaps such as conditional temporal constraints and refinement with hidden variables, which require more than reproducing TLC's outputs. Even benchmark speedups may not transfer to harder specs; faster checking is still useful for iterating before attempting a formal proof.
