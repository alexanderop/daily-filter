---
title: "Three.js: deform a mesh with two sliders"
url: "https://threejs.org/examples/webgl_morphtargets.html"
date: "2026-12-20"
sources:
  - name: "threejs.org"
topics: []
tags:
  - "threejs"
  - "webgl"
  - "graphics"
minutes: 6
format: "article"
brief: "Use two shape targets to round and twist the same mesh without replacing it."
why: "Try one new target that only moves the top row of vertices, then blend it with Twist to see where the combination breaks."
myPosts: []
---
The official demo starts with a subdivided box and offers independent Spherify and Twist controls. The targets keep the same vertex layout but supply different positions, and slider values become the mesh’s morph weights. Open the [example source](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_morphtargets.html) alongside the demo to see where the target positions and controls are defined.
