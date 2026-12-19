---
title: Vite 8.4.4 watches imported assets in bundled mode
url: https://github.com/vitejs/vite/releases/tag/v8.4.4
date: '2026-12-15'
sources:
- name: Vite releases
  detail: 15 Dec 2026
tags:
- vite
- tooling
- frontend
minutes: 1
brief: Vite now watches imported assets in bundled mode and points to the exact source location for invalid worker options or public directory imports.
why: The asset change is easy to check on a Vue demo by editing an imported image while the dev server runs.
---
The patch fixes asset watching in bundled mode and a race when serving a fallback page. Diagnostics for worker options and imports from the public directory now point to the offending code.
