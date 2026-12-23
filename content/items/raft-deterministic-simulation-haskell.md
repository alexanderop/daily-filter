---
title: "We have Antithesis at home: testing a Raft implementation in Haskell"
url: "https://laurentrdc.xyz/posts/antithesis-at-home.html"
date: "2026-12-23"
sources:
  - name: "HN"
    detail: "48 points · 3 comments"
    url: "https://news.ycombinator.com/item?id=51004897"
topics: []
tags:
  - "deterministic simulation"
  - "testing"
  - "distributed systems"
minutes: 24
format: "article"
brief: "A Haskell Raft implementation exposes a race that days of ordinary runs missed: control scheduling and I/O in a replayable simulation rather than waiting for luck."
why: "Borrow the small deterministic harness idea: inject a clock and transport, save the seed, and replay a failing state transition."
myPosts:
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
Laurent P. René de Cotret runs the same abstracted server logic with production I/O or a simulated Haskell runtime. Varying scheduling, injecting partitions and checking temporal properties exposed double votes from forgotten persistence and several other correctness bugs. Unlike a black-box hypervisor, this approach requires effect abstraction in the application; Jepsen and LazyFS also exercise aspects of real persistence outside the simulation.
