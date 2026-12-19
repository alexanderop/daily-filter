---
title: Rolldown 1.4 experiments with deferred module evaluation
url: https://github.com/rolldown/rolldown/releases/tag/v1.4.0
date: '2026-12-02'
sources:
- name: rolldown releases
  detail: v1.4.0 · 2 Dec 2026
tags:
- rolldown
- javascript
- performance
minutes: 5
brief: An import can be part of the bundle while its top-level code waits for the first access to the module namespace.
why: Try this with a costly editor dependency and measure startup time separately from downloaded bytes.
---
Rolldown adds an experimental switch for import defer and import.defer(). Its examples show exactly when module code runs. That distinction matters for modules with side effects that other parts of an app expect during startup.
