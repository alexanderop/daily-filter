---
title: "Exact: Test and verify an app"
url: "https://exact.expo.dev/docs/learn/testing"
date: "2026-12-23"
sources:
  - name: "exact.expo.dev"
topics: []
tags:
  - "testing"
  - "state machines"
  - "local-first"
minutes: 10
format: "article"
brief: "Exact distinguishes written tests, bounded exploration, and source-level write checks. A persisted negative counter can violate an invariant while the happy path passes."
why: "For a local-first UI, test invalid persisted state and keep a separate real-browser or device check for presentation and input."
myPosts:
  - title: "State Machines in Vue: A Union Type, One Function and a Tiny useReducer"
    url: "https://alexop.dev/posts/state-machines-in-vue-with-usereducer"
---
The updated guide describes a headless walk limited by default to six inputs and 400 states. A separate property runner can start from other stored values; its counter example exposes a negative count even if ordinary tests start at one. Exact can prove a restricted write set from source, but actual rendering and host-only interactions still require a real host.
