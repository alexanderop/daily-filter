---
title: This Week in Effect 148
url: https://effect.website/blog/this-week-in-effect/148/
date: '2026-12-14'
sources:
- name: Effect
  detail: 14 Dec 2026
topics:
- effect
tags:
- effect
- typescript
- testing
minutes: 18
brief: Effect UI can now invalidate a single query entry or a whole tag and skip commands during server rendering.
why: After your first Effect UI component, these are the details you’ll need to refresh data and test a button.
myPosts:
- title: 'Effect UI for Vue Developers: Your First Component'
  url: https://alexop.dev/posts/effect-ui-for-vue-developers-first-component
---
The Effect UI update adds Query.invalidate for targeted cache refreshes and Command.skipOnServer for side effects that belong in the browser. The new toBeEnabled() assertion works with both HtmlScene and HtmlPlay. The roundup also covers fixes for scrolling when offscreen rows change size.
