---
title: Vite skips source map work when maps are off
url: https://github.com/vitejs/vite/releases/tag/v8.4.2
date: '2026-12-08'
sources:
- name: vite releases
  detail: v8.4.2 · 8 Dec 2026
tags:
- vite
- performance
- tooling
minutes: 1
brief: Vite 8.4.2 skips generating source maps during native transforms when build.sourcemap is false.
why: Check the setting before comparing build timings for your Astro site or Vue projects.
---
This patch also includes the plugin name in startup errors from the CLI. The dependency scanner now finds imports inside Svelte components that use snippets.
