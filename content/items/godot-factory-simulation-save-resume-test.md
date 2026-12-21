---
title: "Godot Factory Core Lite: A deterministic production chain"
url: "https://github.com/openclawaimac/godot-factory-core-lite"
date: "2026-12-21"
sources:
  - name: "github.com"
topics: []
tags:
  - "godot"
  - "game development"
  - "testing"
minutes: 6
format: "article"
brief: "A small factory demo tests that saving, reloading, and stepping the simulation produces the same state as running straight through."
why: "When handing a factory mechanic to a coding agent, give it one source-to-sink chain and an exact save/resume invariant before adding more content."
myPosts:
  - title: "pstack's Playbooks, Explained as Factorio Factories"
    url: "https://alexop.dev/posts/pstack-playbooks-as-factories"
---
This Godot starter contains a fixed chain with belts, machines, and splitters. The headless test compares two runs after 2,500 ticks and then checks a resumed save against an uninterrupted run 1,500 ticks later. It is an example of a checkable simulation contract, not evidence that the game feels good to play.
