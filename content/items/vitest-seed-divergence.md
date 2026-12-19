---
title: Vitest’s beta shows where two runs of a failed seed diverge
url: https://github.com/vitest-dev/vitest/releases/tag/v5.2.0-beta.2
date: '2026-12-10'
sources:
- name: vitest releases
  detail: v5.2.0-beta.2 · 10 Dec 2026
tags:
- vitest
- testing
- debugging
minutes: 2
brief: The 5.2 beta can shrink generated values after a failure and point out where a replay starts behaving differently.
why: This gives you a way to turn an intermittent sequence of state updates into a smaller test for a Vue reducer.
myPosts:
- title: 'State Machines in Vue: A Union Type, One Function and a Tiny useReducer'
  url: https://alexop.dev/posts/state-machines-in-vue-with-usereducer
---
The experimental features include an option for supplying examples and more help reproducing random inputs. The release also associates console logs with individual attempts and reports module cache usage in the summary.
