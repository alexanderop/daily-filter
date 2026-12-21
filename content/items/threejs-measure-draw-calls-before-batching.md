---
title: "Three.js from Scratch, Part 7: Faster Frames"
url: "https://iodiot.github.io/3d-tutorial/part-7-performance/"
date: "2026-12-21"
sources:
  - name: "iodiot.github.io"
topics: []
tags:
  - "three.js"
  - "performance"
  - "game development"
minutes: 14
format: "article"
brief: "Hold the scene and object count fixed, then compare draw calls and frame time with separate meshes, instancing, and batching."
why: "For a browser game, use this to decide whether repeated scenery needs batching before changing materials or lowering visual quality."
myPosts:
  - title: "The Dirty Flag Pattern, Explained with Snake"
    url: "https://alexop.dev/posts/dirty-flag-pattern-snake"
---
Mike Smahin’s live stress test renders 1,000 to 50,000 objects four ways and reports draw calls, triangles, and frame time. The walkthrough separates CPU submission from GPU work and shows when to read renderer.info. Its published timings use a software renderer, so repeat the comparison on the device that matters.
