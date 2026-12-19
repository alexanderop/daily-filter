---
title: Astro 7.5.2 fixes a slowdown at the end of static builds
url: https://github.com/withastro/astro/releases/tag/astro%407.5.2
date: '2026-12-15'
sources:
- name: Astro releases
  detail: 15 Dec 2026
tags:
- astro
- performance
- tooling
minutes: 1
brief: The final stage of a static Astro build could do work proportional to the number of pages multiplied by the number of routes.
why: If your blog build stalls after generating pages, this is a specific change to measure against your existing timings.
---
Astro fixed a slowdown that affected sites with lots of generated pages and redirects. The same patch fixes prefetching in browsers that expose a null network connection and restores hydration for some islands under a content security policy.
