---
title: A viewport on the past
url: https://www.htmhell.dev/adventcalendar/2026/8/
date: '2026-12-08'
sources:
- name: HTMHell Advent Calendar
  detail: 8 Dec 2026
tags:
- css
- mobile
- testing
minutes: 14
brief: Temporarily removing initial-scale=1 can expose an element that is wider than the phone viewport.
why: Use this as a diagnostic when a code block or interactive article unexpectedly makes the page wider on mobile.
---
Peter-Paul Koch revisits the browser tests behind the familiar viewport meta tag. He compares zoom behavior on real mobile browsers and shows how an initial scale can hide a problem with an oversized element.
