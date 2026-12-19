---
title: "Formally Verifying Signal's Security at the Machine-Code Level"
url: "https://arxiv.org/abs/2612.26424"
date: 2026-12-19
sources:
  - { name: HN, detail: "203 points · 64 comments", url: "https://news.ycombinator.com/item?id=50946331" }
tags: [formal-verification, agents, security]
minutes: 3
brief: "The authors report that agents wrote four million lines of proofs against a much smaller specification that humans checked."
why: "Extends 'Formal Verification for Vue Developers': agents wrote the proofs, humans vetted the spec, which is the split his post argues for."
myPosts:
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
The abstract describes AlphaProof Code, where humans and AI agents write specifications in Lean and autonomous agents write the machine-checked proofs. The team used it to prove key security properties of the unmodified compiled Arm machine code of libsignal. That took about 4.0 million lines of Lean proofs, about 15,000 lines of human-vetted Signal-specific specification and a reusable 15,000-line model of Arm semantics. Summary is from the arXiv abstract only.
