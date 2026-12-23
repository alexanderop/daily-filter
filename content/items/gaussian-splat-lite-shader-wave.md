---
title: "Animate Gaussian splats with shader modifiers in Three.js"
url: "https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite/blob/v2.0.0/docs/SplatModifiers.md"
date: "2026-12-23"
sources:
  - name: "github.com"
topics: []
tags:
  - "three.js"
  - "webgpu"
  - "graphics"
minutes: 7
format: "article"
brief: "Gaussian Splat Lite 2.0 shows a timed sine-wave modifier that moves splats on the GPU without changing their source model. Change the amplitude and watch the effect."
why: "A hands-on Three.js exercise in GPU-driven animation and uniforms, instead of another impressive render with no explanation."
myPosts: []
---
The December 21 release adds stackable per-splat modifiers. The documentation builds a radial wave from position and time uniforms, with GLSL, WGSL and a TSL alternative. Modifiers can be shared across meshes while each mesh has its own parameters; precompiling the shader combination can avoid a pause when enabling it. This is a splat-rendering technique, not ordinary mesh deformation.
