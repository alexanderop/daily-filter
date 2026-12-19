---
title: "GCC, Clang and Rust string sorting is quadratically slow"
url: "https://github.com/tczajka/slow-sort"
date: 2026-12-19
sources:
  - { name: HN, detail: "115 points · 62 comments", url: "https://news.ycombinator.com/item?id=50946046" }
tags: [performance, algorithms]
minutes: 4
brief: "A 100 MB file takes over eight hours to sort with libc++ and just seconds with GNU sort."
why: "Not about AI: software craft and performance, with a reproducible input and hard timings."
---
The repository generates ordinary-looking 100 MB text files that make standard library sorts crawl. A random file sorts in about 6.4 seconds with libstdc++, libc++ or Rust's `sort_unstable`; the adversarial file takes 4 hours with libstdc++, 8 hours 27 minutes with libc++ and 1 hour 10 minutes with Rust. GNU `sort` handles the same adversarial file in 3 to 6 seconds. The README shows the effect but does not explain the mechanism or propose a fix.
