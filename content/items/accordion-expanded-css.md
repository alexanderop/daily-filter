---
title: An accordion with one piece of state
url: https://www.htmhell.dev/adventcalendar/2026/6/
date: '2026-12-06'
sources:
- name: HTMHell Advent Calendar
  detail: 6 Dec 2026
tags:
- html
- accessibility
- css
minutes: 4
brief: A native button inside a heading can expose the same expanded state to a screen reader and to the CSS that shows the panel.
why: It’s a small example of eliminating a second source of truth in a Vue component.
---
Justin Yarbrough explains where heading semantics can get lost inside a summary element. His alternative changes aria-expanded on click and lets CSS use that value to control visibility. Native button behavior handles keyboard activation.
