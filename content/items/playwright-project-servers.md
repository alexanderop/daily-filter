---
title: Playwright 1.66 can start a server for just one project
url: https://github.com/microsoft/playwright/releases/tag/v1.66.0
date: '2026-12-10'
sources:
- name: playwright releases
  detail: v1.66.0 · 10 Dec 2026
tags:
- playwright
- testing
- ci
minutes: 4
brief: A web server can now belong to one Playwright project. It starts when that project or one of its dependents is selected.
why: This fits your work on running only the browser tests affected by a change. The same selection can now skip unused servers.
myPosts:
- title: Run Only the Playwright Tests Your Change Can Affect
  url: https://alexop.dev/posts/run-only-affected-playwright-tests
---
The release also adds retry rules based on the latest failure message. A project can distinguish a crashed worker from a failed assertion, and deferred retries can wait until the first pass through the suite has finished.
