---
title: "Spearhead: Validate animation assets in the engine"
url: "https://cagd.itch.io/spearhead/devlog/1878871/designer-postmortem-spearhead"
date: "2026-12-23"
sources:
  - name: "cagd.itch.io"
topics: []
tags:
  - "game development"
  - "animation"
  - "testing"
minutes: 5
format: "article"
brief: "The team's Maya-to-Unreal imports broke root motion and animation baking. Test one asset end to end before generating the whole set."
why: "When using AI for game assets, validate the exported artifact in your actual game engine before scaling up production."
myPosts:
  - title: "The Dirty Flag Pattern, Explained with Snake"
    url: "https://alexop.dev/posts/dirty-flag-pattern-snake"
---
Designer Christian Wrenn describes a working movement prototype that helped establish the game's direction. Later, animation imports exposed joint hierarchy and baking mismatches that required rig rework. His retrospective recommends validating assets inside the target engine before calling them complete; playtesting also helped refine the design. This is a human team's postmortem, not an AI-generated asset benchmark.
