---
title: Vue 3.5.47 fixes SVG output and custom elements in SSR
url: https://github.com/vuejs/core/blob/v3.5.47/CHANGELOG.md
date: '2026-12-03'
sources:
- name: Vue releases
  detail: v3.5.47 · 3 Dec 2026
topics:
- vue
tags:
- vue
- ssr
- hydration
minutes: 3
brief: Vue’s server compiler now preserves SVG attribute casing and supports v-model on custom elements.
why: Both fixes make useful fixtures for your Playwright hydration checks.
myPosts:
- title: How to Catch Hydration Errors in Playwright Tests (Astro, Nuxt, React SSR)
  url: https://alexop.dev/posts/catch-hydration-errors-playwright-tests
---
The patch also changes how hydration recovers after a static node mismatch. On the compiler side, it follows re-exported types back to the original declaration and preserves full base URLs in srcset.
