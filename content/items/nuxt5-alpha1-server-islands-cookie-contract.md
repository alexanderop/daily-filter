---
title: "Nuxt 5 alpha.1: explicit cookie serialization and new component islands"
url: "https://github.com/nuxt/nuxt/releases/tag/v5.0.0-alpha.1"
date: "2026-12-24"
sources:
  - name: "Daniel Roe (RSS)"
person: "daniel-roe"
topics: []
tags:
  - "nuxt"
  - "vue"
  - "ssr"
  - "performance"
  - "migration"
minutes: 8
format: "article"
brief: "The new Nuxt 5 alpha makes cookies strings by default and renders island markup with HTML comments instead of Teleport. Repeated identical islands render once."
why: "Try a small migration fixture covering numeric-looking cookies and repeated server islands; check both the SSR output and client hydration before changing production."
myPosts: []
---
The December 23 pre-release makes JSON cookies opt-in, with a compatibility composable for older quoted strings. The rewritten islands engine hydrates in one pass; maintainers report 31–39% higher request throughput for island pages and over eightfold for their artificial page with 60 identical islands. Opt-in build caching also cuts an unchanged benchmark build from 1.85 seconds to 0.54 seconds. These are Nuxt's own scoped benchmarks and the release is explicitly an alpha, not yet a production upgrade recommendation.
