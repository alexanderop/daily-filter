---
title: "100x Faster UI Testing? Property-Based Testing with Bombadil (Antithesis)"
url: "https://youtu.be/u5QP7pgu1QY?is=H4gHmwWFJoCQwXU5"
date: "2026-12-20"
sources:
  - name: "Boundary"
    url: "https://boundaryml.com/podcast/2026-12-08-property-testing-formal-verification-for-uis"
topics: []
tags:
  - "testing"
  - "browser-testing"
  - "property-based-testing"
minutes: 65
format: "video"
speaker: "Oskar Wickström"
show: "AI That Works"
brief: "Write a rule that should hold across many browser journeys, then let Bombadil vary the actions instead of scripting every path."
why: "In a local demo shop, try one rule: after add, remove, or reload, the cart badge should match the total quantity in the cart."
myPosts:
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers/"
---
Boundary's episode introduces Antithesis's Bombadil with its creator, Oskar Wickström. The useful shift is from prescribing one path through the UI to checking a rule across many action sequences. Keep a scripted browser test for a known journey; use a property for behavior that should survive different paths. The [manual's properties chapter](https://antithesishq.github.io/bombadil/browser/3.4.1-properties.html) is the quicker starting point if you want to try it without watching the entire episode.
