---
title: Vue Vapor keeps dynamic event bindings inside v-for
url: https://github.com/vuejs/core/blob/v3.6.0-rc.18/CHANGELOG.md
date: '2026-12-04'
sources:
- name: Vue releases
  detail: v3.6.0-rc.18 · 4 Dec 2026
topics:
- vue
tags:
- vue
- vapor
- reactivity
minutes: 3
brief: The Vue 3.6 release candidate fixes a compiler optimization that moved dynamic event bindings out of a loop.
why: Render two rows with different event handlers and you have a small Vue compiler demo for a talk.
---
Release candidate 18 also fixes how the compiler names cached expressions when a component already uses the same names. The runtime restores the expected display value for v-show after hydration.
