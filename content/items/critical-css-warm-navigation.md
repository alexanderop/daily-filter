---
title: "Critical CSS: test the second page too"
url: "https://frontendcasebook.com/critical-css-myth/"
date: "2026-12-20"
sources:
  - name: "frontendcasebook.com"
topics: []
tags:
  - "css"
  - "performance"
  - "astro"
minutes: 3
format: "article"
brief: "Compare a cold landing and a warm click-through before trading a cacheable stylesheet for CSS repeated in every HTML response."
why: "On an Astro blog, measure a cold article and a click to a second article with the cache left on before deciding whether to inline CSS."
myPosts: []
---
An interactive model compares five page views with 11 KB of repeated inline CSS against an 18 KB stylesheet the browser can reuse. It is an illustration, not production telemetry. The experiment is easy to adapt: track CSS bytes, first render, and layout shift on a real cold-to-warm navigation sequence.
