---
title: Automatically verifying software via loops of agony
url: https://ghuntley.com/agony/
date: '2026-12-14'
sources:
- name: Geoffrey Huntley
  detail: 14 Dec 2026
person: geoffrey-huntley
tags:
- testing
- property-based-testing
- ai-agents
minutes: 9
brief: Have an agent list the properties your code must satisfy, then let a test runner search for inputs that break them.
why: Your formal verification post starts with an invariant, and Huntley shows how to look for one in an existing codebase.
myPosts:
- title: 'Formal Verification for Vue Developers: No Math Required'
  url: https://alexop.dev/posts/formal-verification-for-web-developers
---
Huntley asks an agent to turn a list of properties into tests with Hegel or Bombadil. He wants a separate report for each failure before the agent attempts any fixes. Then he adds faults such as dropped connections and skewed clocks to see which properties still hold.
