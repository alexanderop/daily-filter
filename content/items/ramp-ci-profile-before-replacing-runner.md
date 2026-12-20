---
title: "Profile slow CI before swapping the test runner"
url: "https://glass.ramp.com/news/how-we-made-our-ci-3x-faster"
date: "2026-12-20"
sources:
  - name: "glass.ramp.com"
topics:
  - "javascript-weekly"
tags:
  - "ci"
  - "vitest"
  - "testing"
minutes: 9
format: "article"
brief: "Ramp cut full CI from six minutes to 1:50 by fixing bottlenecks in stages. Turning off Vitest isolation broke 650 tests and barely helped."
why: "For selective Playwright runs, time setup separately from test execution, then check whether an indirect fixture change still triggers the full suite before using selection on PRs."
myPosts:
  - title: "Run Only the Playwright Tests Your Change Can Affect"
    url: "https://alexop.dev/posts/run-only-affected-playwright-tests"
---
Splitting long tests and removing waits between independent jobs got Ramp to roughly three minutes before the runner change. Profiling the frontend suite then found that computed styles accounted for about half of the remaining test time. The team uses dependency-based selection for PR feedback but runs everything in the merge queue and explicitly tests the selector.
