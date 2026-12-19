---
title: Vue Vapor changes when function refs run
url: https://github.com/vuejs/core/blob/v3.6.0-rc.19/CHANGELOG.md
date: '2026-12-11'
sources:
- name: Vue releases
  detail: v3.6.0-rc.19 · 11 Dec 2026
topics:
- vue
tags:
- vue
- vapor
- testing
minutes: 3
brief: Vue 3.6 RC 19 calls a function ref after its target is inserted and avoids a second call when a dynamic component switches.
why: You could test this by recording whether the node is connected inside the callback in Vitest Browser Mode.
myPosts:
- title: What Should a Green Test Prove? Vue Testing with Vitest Browser Mode
  url: https://alexop.dev/posts/what-should-a-green-test-prove-vitest-browser-mode
---
The release also addresses refs when a kept-alive component moves back into the document. The compiler now maps template statements for coverage and corrects how it creates a TransitionGroup wrapper in a namespace.
