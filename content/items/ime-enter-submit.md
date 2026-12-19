---
title: When Enter confirms a character and submits the form
url: https://www.htmhell.dev/adventcalendar/2026/3/
date: '2026-12-03'
sources:
- name: HTMHell Advent Calendar
  detail: 3 Dec 2026
tags:
- html
- accessibility
- testing
minutes: 5
brief: While a Japanese input method is composing text, Enter can mean “accept this character.” A form shortcut can send the message too early.
why: This belongs in the keyboard tests for any Vue search box or chat composer you build.
---
The examples show why checking isComposing helps on keydown and how Safari’s event order complicates that check. Try confirming text with an input method before testing the separate Enter press that should submit the form.
