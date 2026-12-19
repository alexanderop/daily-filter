---
title: When a style element belongs in the body
url: https://olliewilliams.xyz/blog/style-in-body-now-valid/
date: '2026-12-04'
sources:
- name: Ollie Williams
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50766658
  detail: Shared 4 Dec 2026
tags:
- html
- css
minutes: 1
brief: A style block inside the body can pass validation when it comes first in its parent and all its rules sit inside @scope.
why: For a self-contained article demo, this keeps its small stylesheet beside the markup.
---
Ollie Williams shows the minimal case with a heading and a color rule. The example is worth comparing with the scoped CSS that Vue generates for a single-file component.
