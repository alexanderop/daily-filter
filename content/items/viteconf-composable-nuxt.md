---
title: "Building a Composable Framework"
url: "https://www.youtube.com/watch?v=kZ0zx3Z9rUo"
date: "2026-12-02"
sources:
  - name: "ViteConf 2026"
    detail: "2026-12-02"
person: "daniel-roe"
topics:
  - "viteconf"
format: "talk"
speaker: "Daniel Roe"
show: "ViteConf 2026"
tags:
  - "nuxt"
  - "vue"
  - "vite"
  - "nitro"
  - "performance"
minutes: 22
brief: "One component edit used to regenerate 49 virtual templates in Nuxt. Tracking each template’s dependencies brought that down to zero in Daniel Roe’s example."
why: "The migration strategy is worth borrowing for a Nuxt layer that several apps depend on."
myPosts:
  - title: "Building a Modular Monolith with Nuxt Layers: A Practical Guide"
    url: "https://alexop.dev/posts/nuxt-layers-modular-monolith"
---
At 06:00 Roe shows how a Nuxt 4 app can adopt the new server API before moving to Nitro 3. Jump to 14:30 for the performance work. Nuxt lets real browser requests interrupt warmup and skips regenerating templates whose inputs stayed the same.
