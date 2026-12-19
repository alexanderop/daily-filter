---
title: "CSS Wrapped 2026: Feature Detection in CSS"
url: "https://www.youtube.com/watch?v=hbe7gSg_Prw"
date: "2026-12-10"
sources:
  - name: "Chrome for Developers"
    detail: "2026-12-10"
topics: []
format: "video"
speaker: "Bramus Van Damme"
show: "Chrome for Developers"
tags:
  - "css"
  - "progressive-enhancement"
  - "web"
minutes: 1
brief: "Can a browser handle @starting-style? The at-rule() test inside @supports gives you a way to ask directly."
why: "A useful check for Vue components that animate on entry and still need to work when the transition is unavailable."
myPosts:
  - title: "How to Write UI Components That Stay Flexible"
    url: "https://alexop.dev/posts/compound-components-in-vue-shadcn"
---
The Chrome team’s clip description introduces two feature queries, at-rule() and named-feature(). The example checks support for an entire at-rule, something a test for a single property value can’t tell you.
