---
title: "HyperFrames: catching the single black frame between clips"
url: "https://github.com/heygen-com/hyperframes/releases/tag/v0.10.64"
date: "2026-12-24"
sources:
  - name: "github.com"
topics: []
tags:
  - "video"
  - "rendering"
  - "regression-testing"
  - "creative-tools"
minutes: 4
format: "article"
brief: "The December 23 update includes a fix for a one-frame gap at clip boundaries. The accompanying regression compares actual rendered frames, not just timeline metadata."
why: "In an HTML-to-video workflow, check the exported frame immediately before and at each cut in addition to preview contact sheets."
myPosts:
  - title: "How I Made an AI Explainer Video in My Own Cloned Voice"
    url: "https://alexop.dev/posts/ai-explainer-video-with-my-cloned-voice"
---
The [merged change](https://github.com/heygen-com/hyperframes/pull/10650) attributes the black frame to rounding at clip boundaries. Its author reports a comparison of a 168-frame fixture in which only the previously black frame changed brightness relative to the older version. This is a targeted regression result, not a guarantee of correct timing for every video.
