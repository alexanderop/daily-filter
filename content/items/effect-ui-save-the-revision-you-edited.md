---
title: "Effect UI: Save the Revision You Edited"
url: "https://eugene1g.github.io/effect-handbook/deep-dives/effect-ui-shared-state-and-remote-data#save-the-revision-you-edited"
date: "2026-12-22"
sources:
  - name: "eugene1g.github.io"
topics: []
tags:
  - "effect"
  - "typescript"
  - "frontend architecture"
minutes: 8
format: "article"
brief: "Keep the original revision with the draft so a background refetch cannot silently turn a stale edit into an overwrite."
why: "Add a test that starts editing revision 7, refetches revision 8, then verifies that Save still submits 7 and keeps the conflicting draft."
myPosts:
  - title: "Effect UI for Vue Developers: Your First Component"
    url: "https://alexop.dev/posts/effect-ui-for-vue-developers-first-component"
---
The example pairs a draft with the revision from the first edit and compares that revision at the write. It also distinguishes a committed write from a failed readback so refreshing the view does not resubmit the write. The walkthrough uses an in-memory service and a test host, not a database or browser test.
