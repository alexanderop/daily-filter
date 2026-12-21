---
title: "TypeScript's new Content Mapper API is a big deal"
url: "https://colinhacks.com/essays/typescript-content-mappers"
date: "2026-12-21"
sources:
  - name: "HN"
    detail: "554 points · 142 comments"
    url: "https://news.ycombinator.com/item?id=50974454"
topics: []
tags:
  - "typescript"
  - "vue"
  - "build tools"
minutes: 7
format: "article"
brief: "Content Mappers can type-check non-TypeScript imports without writing generated declarations, but they do not replace the runtime loader."
why: "After trying Vue's mapper, use a small SQL or CSS import to test whether shared parsing keeps editor diagnostics and the Vite runtime in agreement."
myPosts:
  - title: "Goodbye vue-tsc? Moving a Vue Project to TypeScript 7.1 Content Mappers"
    url: "https://alexop.dev/posts/goodbye-vue-tsc-typescript-7-content-mappers"
---
Colin McDonnell explains how TypeScript 7.1 can ask an external mapper for virtual TypeScript and source diagnostics. Examples include SQL, TOML, CSS, and Vue files. The mapper changes type checking, not JavaScript output, so a bundler plugin or loader still handles runtime imports.
