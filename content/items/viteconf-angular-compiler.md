---
title: "Angular Compilation Past & Future"
url: "https://www.youtube.com/watch?v=FwChdp3v5-Y"
date: "2026-12-01"
sources:
  - name: "ViteConf 2026"
    detail: "2026-12-01"
topics:
  - "viteconf"
format: "talk"
speaker: "Alex Rickabaugh"
show: "ViteConf 2026"
tags:
  - "vite"
  - "oxc"
  - "typescript"
  - "compilers"
minutes: 19
brief: "Angular’s team split template analysis from code generation. An early build fell from about 13 seconds to 4.5."
why: "Your vue-tsc migration runs into a similar question. Which parts of the compiler actually need TypeScript?"
myPosts:
  - title: "Goodbye vue-tsc? Moving a Vue Project to TypeScript 7.1 Content Mappers"
    url: "https://alexop.dev/posts/goodbye-vue-tsc-typescript-7-content-mappers"
---
Alex Rickabaugh describes a Rust analyzer built on Oxc and a separate Node generator that can plug into Vite, Rolldown or esbuild. The speedup in the ViteConf description comes from one early build, so it’s worth timing your own project before drawing conclusions.
