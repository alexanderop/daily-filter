---
title: "What to test when SQLite WASM drops Emscripten"
url: "https://www.sqlite.org/wasm/doc/tip/api-changes.md"
date: "2026-12-20"
sources:
  - name: "www.sqlite.org"
topics:
  - "local-first"
tags:
  - "sqlite"
  - "wasm"
  - "local-first"
minutes: 3
format: "article"
brief: "The SQLite 3.56 documentation flags two migration checks: custom module initialization options are ignored, and overwriting an open virtual file now throws."
why: "For a browser-local database, test WASM loading from the production asset path and what happens if an import targets the same file while it is open."
myPosts: []
---
SQLite's upstream notes describe replacing the Emscripten build with plain clang and moving the internal in-memory filesystem into WASM memory. Each Worker still has its own instance, but this filesystem does not model directories. The project does not publish a measured speedup for virtual filesystem access, so treat this as compatibility work, not a performance promise.
