---
title: Vue Router skips in-component guards during SSR
url: https://github.com/vuejs/router/releases/tag/v5.6.1
date: '2026-12-02'
sources:
- name: Vue Router releases
  detail: v5.6.1 · 2 Dec 2026
topics:
- vue
tags:
- vue
- vue-router
- ssr
minutes: 1
brief: Vue Router 5.6.1 changes which navigation guards run on the server and fixes decoding in generated route names.
why: This is a good edge case for the typed URL examples in your Vue Router article.
myPosts:
- title: 'Type-Safe State in Your URL: Vue Router''s Param Parsers'
  url: https://alexop.dev/posts/type-safe-url-state-vue-router-param-parsers
---
The release separates changes to matching from changes to the route generator. It adds trailing-slash information to the experimental static path pattern and fixes how the plugin unescapes static path segments.
