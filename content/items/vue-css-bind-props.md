---
title: Vue language tools restores prop names in CSS v-bind
url: https://github.com/vuejs/language-tools/releases/tag/v3.4.1
date: '2026-12-07'
sources:
- name: Vue language tools
  detail: v3.4.1 · 7 Dec 2026
topics:
- vue
tags:
- vue
- tooling
- css
minutes: 1
brief: The 3.4.1 patch keeps names from defineProps and defineSlots in scope when a component references them from CSS.
why: You can reproduce the boundary with a single component whose color comes from a typed prop.
---
The release also reports code generation failures as errors on the affected file. A separate fix prevents a TypeScript assertion failure while emitting declaration maps for certain components.
