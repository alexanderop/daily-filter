---
title: "Primitives That Compose, Eventually"
url: "https://www.youtube.com/watch?v=WMpWC33sarY"
date: "2026-12-03"
sources:
  - name: "ViteConf 2026"
    detail: "2026-12-03"
topics:
  - "viteconf"
format: "talk"
speaker: "Manuel Schiller"
show: "ViteConf 2026"
tags:
  - "vite"
  - "tanstack"
  - "architecture"
  - "ssr"
minutes: 18
brief: "TanStack Start went from wrapping Vite in its own CLI to running as a Vite plugin."
why: "Your microfrontend examples depend on independently built pieces, and Schiller ends with what happens when their versions drift."
myPosts:
  - title: "How to build Microfrontends with Module Federation and Vue"
    url: "https://alexop.dev/posts/how-to-build-microfrontends-with-module-federation-and-vue"
---
The ViteConf description traces how the Environment API lets plugins share a build without knowing about each other. Schiller then moves up to server functions, middleware and serialization, ending with a deployment problem that arises when yesterday’s client talks to today’s server.
