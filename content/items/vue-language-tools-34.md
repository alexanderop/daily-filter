---
title: Vue language tools 3.4 generates its syntax highlighter from a parser
url: https://github.com/vuejs/language-tools/releases/tag/v3.4.0
date: '2026-12-05'
sources:
- name: Vue language tools
  detail: v3.4.0 · 5 Dec 2026
topics:
- vue
tags:
- vue
- typescript
- tooling
minutes: 7
brief: An “as” inside v-if could throw off highlighting for the next several lines. The new grammar fixed all 23 reported highlighting issues.
why: Your vue-tsc migration covers type checking. This shows a separate job your editor still has to do for Vue templates.
myPosts:
- title: Goodbye vue-tsc? Moving a Vue Project to TypeScript 7.1 Content Mappers
  url: https://alexop.dev/posts/goodbye-vue-tsc-typescript-7-content-mappers
---
The team generated a recursive-descent TextMate grammar from a single syntax definition. In their 154-file test set, they report better highlighting for 65 files and no regressions. The before-and-after screenshots make the change easy to see.
