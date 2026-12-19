---
title: "One Rule, One Throwaway Skill: Agent Migrations with ast-grep"
url: "https://www.youtube.com/watch?v=BLXKd0IUqM8"
date: "2026-12-07"
sources:
  - name: "AI Engineer"
    detail: "2026-12-07"
topics:
  - "ai-engineer"
format: "talk"
speaker: "Justin Poehnelt"
show: "AI Engineer"
tags:
  - "effect"
  - "typescript"
  - "ast-grep"
  - "ai-agents"
  - "linting"
minutes: 24
brief: "An Effect migration can pass every test and still swallow errors. A shrinking list of exceptions makes unfinished work visible."
why: "Your lint rules already give agents immediate feedback. Here’s a way to make one temporary rule tell you when a migration is done."
myPosts:
  - title: "My Opinionated ESLint + Oxlint Setup for Vue Projects"
    url: "https://alexop.dev/posts/opinionated-eslint-setup-vue-projects"
  - title: "Effect UI for Vue Developers: Your First Component"
    url: "https://alexop.dev/posts/effect-ui-for-vue-developers-first-component"
---
Poehnelt’s chapters pair a concrete failure at 03:29 with an ast-grep rule at 05:06. Existing violations go on an ignore list that gets shorter as the agent works. At 11:53 he compares rules and skills, including shortcuts that changed public interfaces.
