---
title: Astro 7.4.14 fixes stale collections during development
url: https://github.com/withastro/astro/releases/tag/astro%407.4.14
date: '2026-12-01'
sources:
- name: astro releases
  detail: astro@7.4.14 · 1 Dec 2026
tags:
- astro
- tooling
- caching
minutes: 3
brief: Editing a collection schema and its data together could leave Astro serving entries parsed under the old rules.
why: It explains a particularly confusing failure when you change the frontmatter of several blog posts at once.
---
The old parsed entries could survive until the data store was deleted. This patch also fixes local font loading for npm packages and the way optimized font fallbacks handle bold and italic text.
